import type { Document, ComplianceItem, User, AuditLog } from './types';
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
    
    // Fetch all documents once
    const { data: documents, error: documentsError } = await supabase.from('documents').select('status,department');

    if(documentsError) {
        console.error("Error fetching documents for stats", documentsError);
        return {
            totalDocuments: 0,
            pendingReview: 0,
            approved: 0,
            archived: 0,
            departmentCounts: []
        }
    }
    
    const totalDocuments = documents.length;
    const pendingReview = documents.filter(d => d.status === 'In Review').length;
    const approved = documents.filter(d => d.status === 'Approved').length;
    const archived = documents.filter(d => d.status === 'Archived').length;

    const departmentCountsMap = documents.reduce((acc, doc) => {
        if (doc.department) {
            acc[doc.department] = (acc[doc.department] || 0) + 1;
        }
        return acc;
    }, {} as Record<string, number>);

    const departmentCounts = Object.entries(departmentCountsMap).map(([name, count]) => ({ name, documents: count }));

    return {
        totalDocuments,
        pendingReview,
        approved,
        archived,
        departmentCounts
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

    // This function should only handle text-based files for previews.
    const isTextBased = filePath.toLowerCase().endsWith('.txt') || filePath.toLowerCase().endsWith('.md');
    
    if (!isTextBased) {
        return ""; // Return empty for non-text files, viewer will handle it
    }

    const { data, error } = await supabase.storage.from('documents').download(filePath);

    if (error) {
        console.error('Error downloading document content:', error);
        return "Error: Could not load document content.";
    }
    
    return data.text();
}

export async function getAuditTrailForDocument(documentId: string): Promise<AuditLog[]> {
    const supabase = createClient();
    const { data, error } = await supabase
        .from('audit_trail')
        .select(`
            id,
            timestamp: created_at,
            action,
            details,
            user:users (id, name, avatar_url)
        `)
        .eq('document_id', documentId)
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching audit trail:', error);
        return [];
    }

    return data.map((log: any) => {
        const userData = Array.isArray(log.user) ? log.user[0] : log.user;
        return {
            ...log,
            user: {
                id: userData?.id || '',
                name: userData?.name || 'System',
                avatarUrl: userData?.avatar_url || 'user-avatar'
            }
        };
    }) as AuditLog[];
}
