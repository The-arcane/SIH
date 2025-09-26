import type { Document, ComplianceItem, User } from './types';
import { createClient } from './supabase/server';

export async function getDocuments(limit?: number): Promise<Document[]> {
    const supabase = createClient();
    let query = supabase.from('documents').select(`
        id,
        name,
        department,
        status,
        uploaded_at,
        file_path,
        summary,
        actionable_items,
        uploader:users(id, name, avatar_url)
    `).order('uploaded_at', { ascending: false });

    if (limit) {
        query = query.limit(limit);
    }

    const { data, error } = await query;

    if (error) {
        console.error('Error fetching documents:', error);
        return [];
    }

    // The result from Supabase for a joined table can be an array or an object.
    // The type system expects a single uploader object, but if the relationship is one-to-many, 
    // it might return an array. Let's handle both cases gracefully.
    return data.map(doc => {
        const uploaderData = Array.isArray(doc.uploader) ? doc.uploader[0] : doc.uploader;
        return {
            ...doc,
            uploader: {
                id: uploaderData?.id || '',
                name: uploaderData?.name || 'Unknown',
                avatarUrl: uploaderData?.avatar_url || 'user-avatar'
            }
        };
    }) as Document[];
}

export async function getDocumentById(id: string): Promise<Document | null> {
    const supabase = createClient();
    const { data, error } = await supabase.from('documents').select(`
         id,
        name,
        department,
        status,
        uploaded_at,
        file_path,
        summary,
        actionable_items,
        uploader:users(id, name, avatar_url)
    `).eq('id', id).single();
    
    if (error) {
        console.error('Error fetching document:', error);
        return null;
    }

    const doc = data;
    const uploaderData = Array.isArray(doc.uploader) ? doc.uploader[0] : doc.uploader;

    return {
        ...doc,
        uploader: {
            id: uploaderData?.id || '',
            name: uploaderData?.name || 'Unknown',
            avatarUrl: uploaderData?.avatar_url || 'user-avatar'
        }
    } as Document;
}


export async function getComplianceItems(): Promise<ComplianceItem[]> {
    const supabase = createClient();
    const { data, error } = await supabase.from('compliance_items').select(`
        *,
        owner:users(name)
    `);

    if (error) {
        console.error('Error fetching compliance items:', error);
        return [];
    }
    
    return data.map(item => {
        const ownerData = Array.isArray(item.owner) ? item.owner[0] : item.owner;
        return {
            ...item,
            owner: ownerData?.name || 'Unassigned'
        }
    }) as ComplianceItem[];
}

export async function getUsers(): Promise<User[]> {
    const supabase = createClient();
    const { data, error } = await supabase.from('users').select('*');
    if (error) {
        console.error('Error fetching users:', error);
        return [];
    }
    return data as User[];
}

export async function getDashboardStats() {
    const supabase = createClient();
    const { count: totalDocuments, error: totalError } = await supabase.from('documents').select('id', { count: 'exact', head: true });
    const { count: pendingReview, error: pendingError } = await supabase.from('documents').select('id', { count: 'exact', head: true }).eq('status', 'In Review');
    const { count: approved, error: approvedError } = await supabase.from('documents').select('id', { count: 'exact', head: true }).eq('status', 'Approved');
    const { count: archived, error: archivedError } = await supabase.from('documents').select('id', { count: 'exact', head: true }).eq('status', 'Archived');

    if(totalError || pendingError || approvedError || archivedError) {
        console.error("Error fetching stats", { totalError, pendingError, approvedError, archivedError });
    }

    return {
        totalDocuments: totalDocuments || 0,
        pendingReview: pendingReview || 0,
        approved: approved || 0,
        archived: archived || 0
    }
}


export async function getDocumentContent(fileUrl: string): Promise<string> {
    const supabase = createClient();
    
    if (!fileUrl) {
        return "Error: Invalid file URL provided.";
    }

    const url = new URL(fileUrl);
    // The path is encoded, so we need to decode it.
    // The pathname will be like /storage/v1/object/public/documents/USER_ID/FILENAME
    // We want to extract the part after /documents/
    const filePath = decodeURIComponent(url.pathname.split('/documents/')[1]);

    if (!filePath) {
        return "Error: Could not determine file path from URL.";
    }

    const { data, error } = await supabase.storage.from('documents').download(filePath);

    if (error) {
        console.error('Error downloading document content:', error);
        return "Error: Could not load document content.";
    }

    const isPdf = filePath.toLowerCase().endsWith('.pdf');

    if (isPdf) {
        try {
            const pdf = (await import('pdf-parse')).default;
            const buffer = await data.arrayBuffer();
            const pdfData = await pdf(Buffer.from(buffer));
            return pdfData.text;
        } catch (pdfError) {
            console.error('Error parsing PDF:', pdfError);
            return "Error: Could not parse PDF content.";
        }
    } else {
        return data.text();
    }
}
