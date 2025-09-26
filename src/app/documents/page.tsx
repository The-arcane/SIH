import { DocumentTable } from "@/components/documents/DocumentTable";
import { getDocuments } from "@/lib/data";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default async function DocumentsPage() {
    const documents = await getDocuments();

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>All Documents</CardTitle>
                    <CardDescription>Browse, search, and manage all documents in the system.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Suspense fallback={<Skeleton className="h-[400px] w-full" />}>
                        <DocumentTable documents={documents} />
                    </Suspense>
                </CardContent>
            </Card>
        </div>
    )
}