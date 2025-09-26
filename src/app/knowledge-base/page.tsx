import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getDocuments } from "@/lib/data";
import Link from "next/link";
import { FileText, Archive } from "lucide-react";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import type { Document } from "@/lib/types";
import { SearchAndAnswer } from "@/components/knowledge-base/SearchAndAnswer";

// Mock data to display until the database is populated
const mockDocuments: Document[] = [
    { id: 'doc-1', name: 'Annual Safety Report 2023', department: 'Safety', status: 'Approved', uploaded_at: new Date().toISOString(), uploader: { id: 'user-1', name: 'Admin', avatarUrl: ''}, file_path: '#' },
    { id: 'doc-2', name: 'Q3 Marketing Strategy', department: 'Marketing', status: 'Archived', uploaded_at: new Date().toISOString(), uploader: { id: 'user-2', name: 'Jane Doe', avatarUrl: ''}, file_path: '#' },
    { id: 'doc-3', name: 'New Employee Onboarding Guide', department: 'HR', status: 'Approved', uploaded_at: new Date().toISOString(), uploader: { id: 'user-1', name: 'Admin', avatarUrl: ''}, file_path: '#' },
    { id: 'doc-4', name: 'Vendor Contract - TechCorp', department: 'Legal', status: 'Approved', uploaded_at: new Date().toISOString(), uploader: { id: 'user-3', name: 'John Smith', avatarUrl: ''}, file_path: '#' },
];

async function KnowledgeBaseContent() {
    const documents = await getDocuments();
    const approvedOrArchived = documents.filter(d => d.status === 'Approved' || d.status === 'Archived');
    const displayDocs = approvedOrArchived.length > 0 ? approvedOrArchived : mockDocuments;

    if (displayDocs.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center text-center p-10 text-muted-foreground border-2 border-dashed rounded-lg">
                <Archive className="h-12 w-12 mb-4"/>
                <h3 className="text-lg font-semibold">The Knowledge Base is Empty</h3>
                <p className="text-sm">Approved and archived documents will appear here.</p>
            </div>
        )
    }

    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {displayDocs.map(doc => (
                <Link href={`/documents/${doc.id}`} key={doc.id}>
                    <Card className="hover:border-primary transition-colors h-full">
                        <CardHeader className="flex flex-row items-center gap-4 space-y-0 p-4">
                            <FileText className="h-8 w-8 text-muted-foreground" />
                            <div className="grid gap-1">
                                <CardTitle className="text-base line-clamp-2">{doc.name}</CardTitle>

                                <CardDescription>{doc.department} Department</CardDescription>
                            </div>
                        </CardHeader>
                    </Card>
                </Link>
            ))}
        </div>
    )
}

export default async function KnowledgeBasePage() {
    return (
        <div className="space-y-6">
            <div className="space-y-1">
                <h1 className="text-2xl font-bold">Knowledge Base</h1>
                <p className="text-muted-foreground">Searchable archive of all finalized and approved documents.</p>
            </div>

            <SearchAndAnswer />

            <Suspense fallback={<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {[...Array(8)].map((_, i) => <Skeleton key={i} className="h-28" />)}
            </div>}>
               <KnowledgeBaseContent />
            </Suspense>
        </div>
    );
}
