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
  
  // Sanitize filename
  const sanitizedFileName = documentFile.name.replace(/[^a-z0-9_.-]/gi, '_').toLowerCase();
  const filePath = `${user.id}/${Date.now()}-${sanitizedFileName}`;

  // Upload file to Supabase Storage
  const { error: storageError } = await supabase.storage
    .from('documents')
    .upload(filePath, documentFile);

  if (storageError) {
    console.error('Storage Error:', storageError);
    return { error: `Failed to upload file: ${storageError.message}` };
  }
  
  // Get public URL for the uploaded file
  const { data: urlData } = supabase.storage.from('documents').getPublicUrl(filePath);
  
  if (!urlData) {
      // Attempt to delete the file from storage if we can't get the URL
      await supabase.storage.from('documents').remove([filePath]);
      return { error: 'Failed to get public URL for the document.' };
  }

  // Create document record in the database
  const { data, error: dbError } = await supabase
    .from('documents')
    .insert({
      name,
      department,
      uploader_id: user.id,
      file_path: urlData.publicUrl, // Store the full public URL
    })
    .select('id')
    .single();

  if (dbError) {
    console.error('Database Error:', dbError);
    // Attempt to delete the file from storage if DB insert fails
    await supabase.storage.from('documents').remove([filePath]);
    return { error: `Failed to create document record: ${dbError.message}` };
  }

  revalidatePath('/documents');
  revalidatePath(`/documents/${data.id}`);
  return { id: data.id };
}

export type AnalysisResult = {
  summary: SummarizeUploadedDocumentOutput;
  actionableItems: IdentifyActionableItemsOutput;
  category: CategorizeDocumentByDepartmentOutput;
};

async function fileToDataURI(file: File): Promise<string> {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const base64 = buffer.toString('base64');
    return `data:${file.type};base64,${base64}`;
}


export async function analyzeDocument(formData: FormData): Promise<{data: AnalysisResult | null; error: string | null}> {
  const file = formData.get('file') as File;

  if (!file || file.size === 0) {
    return { data: null, error: 'A file is required for analysis.' };
  }

  try {
    const documentDataUri = await fileToDataURI(file);
    
    if (!documentDataUri) {
        return { data: null, error: 'The document appears to be empty or could not be read.' };
    }

    // Run AI flows in parallel
    const [summaryResult, actionsResult, categoryResult] = await Promise.all([
      summarizeUploadedDocument({ documentDataUri }),
      identifyActionableItems({ documentDataUri }),
      categorizeDocumentByDepartment({ documentDataUri })
    ]);
    
    return {
      data: {
        summary: summaryResult,
        actionableItems: actionsResult,
        category: categoryResult,
      },
      error: null
    };
  } catch (e: any) {
    console.error("Analysis action failed:", e);
    return { data: null, error: e.message || 'An unexpected error occurred during analysis.' };
  }
}
