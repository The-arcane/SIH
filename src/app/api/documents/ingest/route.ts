// src/app/api/documents/ingest/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function POST(req: NextRequest) {
  const authToken = req.headers.get('authorization')?.split(' ')[1];
  
  if (authToken !== process.env.N8N_WEBHOOK_SECRET) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabase = createClient();
  
  try {
    const { name, department, uploaderEmail, publicUrl, source } = await req.json();

    if (!name || !department || !uploaderEmail || !publicUrl) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Find the uploader's ID based on their email.
    // In a real scenario, you might want more robust user lookup.
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('id')
      .eq('email', uploaderEmail)
      .single();

    if (userError || !user) {
      console.error('Uploader not found:', userError);
      // For now, let's fall back to a default admin user ID if you have one,
      // or return an error. Returning an error is safer.
      return NextResponse.json({ error: `Uploader with email ${uploaderEmail} not found.` }, { status: 404 });
    }

    const { data, error: dbError } = await supabase
      .from('documents')
      .insert({
        name,
        department,
        uploader_id: user.id,
        file_path: publicUrl,
        status: 'Pending', // All ingested documents start as Pending
        // You could add a 'source' field to your table to track this
        // source: source || 'email' 
      })
      .select('id')
      .single();

    if (dbError) {
      console.error('Database Error:', dbError);
      return NextResponse.json({ error: `Failed to create document record: ${dbError.message}` }, { status: 500 });
    }

    revalidatePath('/documents');
    revalidatePath(`/documents/${data.id}`);

    // You could trigger the analysis flow from here as a next step
    // For now, we'll just return the ID.
    // await analyzeDocument(formData);

    return NextResponse.json({ success: true, documentId: data.id }, { status: 201 });

  } catch (error: any) {
    console.error('Ingestion API Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
