'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import {
  summarizeUploadedDocument,
  type SummarizeUploadedDocumentInput,
} from '@/ai/flows/summarize-uploaded-document';
import {
  identifyActionableItems,
  type IdentifyActionableItemsInput,
} from '@/ai/flows/identify-actionable-items';
import {
  categorizeDocumentByDepartment,
  type CategorizeDocumentByDepartmentInput,
} from '@/ai/flows/categorize-document-by-department';
import type { Document } from '@/lib/types';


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
  
  // Once uploaded, run AI analysis in the background (don't await)
  runAiAnalysis(filePath);

  // Create document record in the database
  const { data, error: dbError } = await supabase
    .from('documents')
    .insert({
      name,
      department,
      uploader_id: user.id,
      file_path: filePath,
      status: 'Pending',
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
  return { id: data.id };
}


async function runAiAnalysis(filePath: string) {
    const cookieStore = cookies();
    const supabase = createClient(cookieStore);

    // Get document ID from file_path
    const { data: docData, error: docError } = await supabase
        .from('documents')
        .select('id, name')
        .eq('file_path', filePath)
        .single();
    
    if (docError || !docData) {
        console.error('Error fetching document for AI analysis:', docError);
        return;
    }

    const documentId = docData.id;
    const documentName = docData.name;

    // Download content for analysis
    const { data: blob, error: downloadError } = await supabase.storage.from('documents').download(filePath);
    if(downloadError) {
        console.error(`Failed to download ${filePath} for analysis`, downloadError);
        return;
    }
    const documentContent = await blob.text();

    try {
        // Prepare inputs for AI flows
        const summaryInput: SummarizeUploadedDocumentInput = { documentContent };
        const itemsInput: IdentifyActionableItemsInput = { documentText: documentContent };
        const categoryInput: CategorizeDocumentByDepartmentInput = { documentText: documentContent };

        // Run AI flows
        const [summaryResult, itemsResult, categoryResult] = await Promise.all([
            summarizeUploadedDocument(summaryInput),
            identifyActionableItems(itemsInput),
            categorizeDocumentByDepartment(categoryInput)
        ]);

        // Update document with AI results
        const { error: updateError } = await supabase
            .from('documents')
            .update({
                summary: summaryResult.summary,
                actionable_items: itemsResult.actionableItems,
                // We can also update department based on AI, but for now we stick with user input
                // department: categoryResult.department, 
                status: 'In Review' // Move to next status after analysis
            })
            .eq('id', documentId);

        if (updateError) {
            console.error('Failed to update document with AI analysis:', updateError);
        } else {
            console.log(`AI analysis complete for document ${documentId}`);
            revalidatePath(`/documents/${documentId}`);
            revalidatePath('/documents');
            revalidatePath('/');
        }

    } catch (aiError) {
        console.error('An error occurred during AI processing:', aiError);
        // Optionally, update status to indicate failure
        await supabase.from('documents').update({ status: 'Pending' }).eq('id', documentId);
    }
}
