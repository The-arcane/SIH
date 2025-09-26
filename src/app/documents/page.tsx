import { DocumentTable } from "@/components/documents/DocumentTable";
import { mockDocuments } from "@/lib/data";

export default function DocumentsPage() {
    return (
        <div>
            <DocumentTable documents={mockDocuments} />
        </div>
    )
}
