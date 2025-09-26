import { DocumentTable } from "@/components/documents/DocumentTable";
import { getDocuments } from "@/lib/data";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default async function DocumentsPage() {
    const documents = await getDocuments();

    return (
        <div>
            <Suspense fallback={<Skeleton className="h-[400px] w-full" />}>
                <DocumentTable documents={documents} />
            </Suspense>
        </div>
    )
}
