'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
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
