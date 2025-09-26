import type { Document, ComplianceItem, User } from './types';
import { createClient } from './supabase/server';

export async function getDocuments(limit?: number) {
    const supabase = createClient();
    let query = supabase.from('documents').select(`
        *,
        uploader:users(*)
    `).order('uploaded_at', { ascending: false });

    if (limit) {
        query = query.limit(limit);
    }

    const { data, error } = await query;

    if (error) {
        console.error('Error fetching documents:', error);
        return [];
    }

    // Transform the data to match the Document type
    return data.map(doc => ({
        ...doc,
        uploader: {
            name: doc.uploader?.name || 'Unknown',
            avatarUrl: doc.uploader?.avatar_url || 'user-avatar'
        }
    })) as Document[];
}

export async function getDocumentById(id: string) {
    const supabase = createClient();
    const { data, error } = await supabase.from('documents').select(`
        *,
        uploader:users(*)
    `).eq('id', id).single();
    
    if (error) {
        console.error('Error fetching document:', error);
        return null;
    }

    return {
        ...data,
        uploader: {
            name: data.uploader?.name || 'Unknown',
            avatarUrl: data.uploader?.avatar_url || 'user-avatar'
        }
    } as Document;
}


export async function getComplianceItems() {
    const supabase = createClient();
    const { data, error } = await supabase.from('compliance_items').select(`
        *,
        owner:users(name)
    `);

    if (error) {
        console.error('Error fetching compliance items:', error);
        return [];
    }
    
    return data.map(item => ({
        ...item,
        owner: item.owner?.name || 'Unassigned'
    })) as ComplianceItem[];
}

export async function getUsers() {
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
    const { data: total, error: totalError } = await supabase.from('documents').select('id', { count: 'exact', head: true });
    const { data: pending, error: pendingError } = await supabase.from('documents').select('id', { count: 'exact', head: true }).eq('status', 'In Review');
    const { data: approved, error: approvedError } = await supabase.from('documents').select('id', { count: 'exact', head: true }).eq('status', 'Approved');
    const { data: archived, error: archivedError } = await supabase.from('documents').select('id', { count: 'exact', head: true }).eq('status', 'Archived');

    if(totalError || pendingError || approvedError || archivedError) {
        console.error("Error fetching stats", { totalError, pendingError, approvedError, archivedError });
    }

    return {
        totalDocuments: total || 0,
        pendingReview: pending || 0,
        approved: approved || 0,
        archived: archived || 0
    }
}
