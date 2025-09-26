'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import type { Document } from '@/lib/types';
import {
  summarizeUploadedDocument,
  type SummarizeUploadedDocumentOutput,
} from '@/ai/flows/summarize-uploaded-document';
import {
  identifyActionableItems,
  type IdentifyActionableItemsOutput,
} from '@/ai/flows/identify-actionable-items';
import {
  categorizeDocumentByDepartment,
  type CategorizeDocumentByDepartmentOutput,
} from '@/ai/flows/categorize-document-by-department';
import {
  verifySignatureAndStamp,
  type VerifySignatureAndStampOutput,
} from '@/ai/flows/verify-signature-and-stamp';
import { generateEmbedding } from '@/ai/flows/generate-embedding';
import { searchDocuments } from '@/ai/flows/search-documents';
import { searchAndAnswer, type SearchAndAnswerOutput } from '@/ai/flows/search-and-answer';

async function fileToDataURI(file: File): Promise<string> {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const base64 = buffer.toString('base64');
    return `data:${file.type};base64,${base64}`;
}

export async function createDocument(formData: FormData) {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'You must be logged in to create a document.' };
  }

  const name = formData.get('name') as string;
  const department = formData.get('department') as Document['department'];
  const documentFile = formData.get('documentFile') as File;

  if (!documentFile || documentFile.size === 0) {
    return { error: 'A document file is required.' };
  }
  
  // 1. Upload the file
  const sanitizedFileName = documentFile.name.replace(/[^a-z0-9_.-]/gi, '_').toLowerCase();
  const filePath = `${user.id}/${Date.now()}-${sanitizedFileName}`;

  const { error: storageError } = await supabase.storage
    .from('documents')
    .upload(filePath, documentFile);

  if (storageError) {
    console.error('Storage Error:', storageError);
    return { error: `Failed to upload file: ${storageError.message}` };
  }
  
  const { data: urlData } = supabase.storage.from('documents').getPublicUrl(filePath);
  
  if (!urlData) {
      await supabase.storage.from('documents').remove([filePath]);
      return { error: 'Failed to get public URL for the document.' };
  }

  // 2. Create the document record
  const { data, error: dbError } = await supabase
    .from('documents')
    .insert({
      name,
      department,
      uploader_id: user.id,
      file_path: urlData.publicUrl,
      status: 'Pending' // Start with Pending status
    })
    .select('id')
    .single();

  if (dbError) {
    console.error('Database Error:', dbError);
    await supabase.storage.from('documents').remove([filePath]);
    return { error: `Failed to create document record: ${dbError.message}` };
  }
  
  const documentId = data.id;

  // Add to audit trail
  await supabase.from('audit_trail').insert({
    document_id: documentId,
    user_id: user.id,
    action: 'CREATE',
    details: `Document "${name}" was uploaded.`
  });
  
  // 3. Automatically trigger analysis
  try {
    const documentDataUri = await fileToDataURI(documentFile);
    
    const [summaryResult, actionsResult, categoryResult] = await Promise.all([
      summarizeUploadedDocument({ documentDataUri }),
      identifyActionableItems({ documentDataUri }),
      categorizeDocumentByDepartment({ documentDataUri }),
    ]);

    await updateDocumentWithAnalysis({
      documentId,
      summary: summaryResult.summary,
      actionableItems: actionsResult.actionableItems,
      category: categoryResult.department,
    });
    
  } catch (e: any) {
    // If analysis fails, we don't want to fail the whole upload.
    // The document is already created, it will just remain in 'Pending' status.
    console.error("Post-upload analysis failed:", e);
    
    // We can add a specific audit log for this failure
    await supabase.from('audit_trail').insert({
      document_id: documentId,
      user_id: user.id, // or a system user ID
      action: 'ANALYZE_FAIL',
      details: `Automated AI analysis failed upon upload. Reason: ${e.message}`
    });
  }


  revalidatePath('/documents');
  revalidatePath(`/documents/${documentId}`);
  return { id: documentId };
}

export type AnalysisResult = {
  summary: SummarizeUploadedDocumentOutput;
  actionableItems: IdentifyActionableItemsOutput;
  category: CategorizeDocumentByDepartmentOutput;
  verification: VerifySignatureAndStampOutput;
  documentId: string;
};


export async function analyzeDocument(formData: FormData): Promise<{data: AnalysisResult | null; error: string | null}> {
  const file = formData.get('file') as File;
  const documentId = formData.get('documentId') as string;

  if (!file || file.size === 0) {
    return { data: null, error: 'A file is required for analysis.' };
  }

  if (!documentId) {
    return { data: null, error: 'A document ID is required for analysis.' };
  }

  try {
    const documentDataUri = await fileToDataURI(file);
    
    if (!documentDataUri) {
        return { data: null, error: 'The document appears to be empty or could not be read.' };
    }

    const [summaryResult, actionsResult, categoryResult, verificationResult] = await Promise.all([
      summarizeUploadedDocument({ documentDataUri }),
      identifyActionableItems({ documentDataUri }),
      categorizeDocumentByDepartment({ documentDataUri }),
      verifySignatureAndStamp({ documentDataUri }),
    ]);

    await updateDocumentWithAnalysis({
      documentId,
      summary: summaryResult.summary,
      actionableItems: actionsResult.actionableItems,
      category: categoryResult.department,
    });
    
    return {
      data: {
        summary: summaryResult,
        actionableItems: actionsResult,
        category: categoryResult,
        verification: verificationResult,
        documentId: documentId,
      },
      error: null
    };
  } catch (e: any) {
    console.error("Analysis action failed:", e);
    return { data: null, error: e.message || 'An unexpected error occurred during analysis.' };
  }
}

export async function updateDocumentWithAnalysis(payload: {
  documentId: string;
  summary: string;
  actionableItems: string[];
  category: string;
}) {
  const { documentId, summary, actionableItems, category } = payload;
  
  const embedding = await generateEmbedding({ text: summary });

  const cookieStore = cookies();
  const supabase = createClient(cookieStore);

  const { data: { user } } = await supabase.auth.getUser();

  const { error } = await supabase
    .from('documents')
    .update({
      summary,
      actionable_items: actionableItems,
      department: category,
      summary_embedding: embedding,
      status: 'In Review',
    })
    .eq('id', documentId);

  if (error) {
    console.error('Error updating document with analysis:', error);
    return { error: 'Failed to save analysis results.' };
  }

  if (user) {
    await supabase.from('audit_trail').insert({
      document_id: documentId,
      user_id: user.id,
      action: 'ANALYZE',
      details: 'AI analysis completed (summary, actions, category).'
    });
  }

  revalidatePath('/documents');
  revalidatePath(`/documents/${documentId}`);

  return { error: null };
}

export async function performSearch(query: string) {
  if (!query) return [];

  const results = await searchDocuments({ query });
  return results;
}

export async function performSearchAndAnswer(query: string): Promise<SearchAndAnswerOutput> {
  if (!query) return { answer: 'Please provide a question.', sources: [] };

  const results = await searchAndAnswer({ query });
  return results;
}
