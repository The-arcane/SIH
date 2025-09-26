import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { mockDocuments } from "@/lib/data";
import Link from "next/link";
import { FileText } from "lucide-react";

export default function KnowledgeBasePage() {
    const archivedDocs = mockDocuments.filter(d => d.status === 'Approved' || d.status === 'Archived');
    return (
        <div className="space-y-6">
            <div className="space-y-1">
                <h1 className="text-2xl font-bold">Knowledge Base</h1>
                <p className="text-muted-foreground">Searchable archive of all finalized and approved documents.</p>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {archivedDocs.map(doc => (
                    <Link href={`/documents/${doc.id}`} key={doc.id}>
                        <Card className="hover:border-primary transition-colors">
                            <CardHeader className="flex flex-row items-center gap-4 space-y-0 p-4">
                                <FileText className="h-8 w-8 text-muted-foreground" />
                                <div className="grid gap-1">
                                    <CardTitle className="text-base">{doc.name}</CardTitle>
                                    <CardDescription>{doc.department} Department</CardDescription>
                                </div>
                            </CardHeader>
                        </Card>
                    </Link>
                ))}
            </div>
        </div>
    );
}
