import { AiAnalysis } from "@/components/documents/AiAnalysis";
import { DocumentViewer } from "@/components/documents/DocumentViewer";
import { mockDocuments } from "@/lib/data";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { Document } from "@/lib/types";
import { getPlaceholderImage } from "@/lib/placeholder-images";

export default function DocumentDetailPage({ params }: { params: { id: string } }) {
  const document = mockDocuments.find(doc => doc.id === params.id);
  if (!document) {
    notFound();
  }
  
  const statusVariant = (status: Document['status']) => {
    switch (status) {
      case 'Approved': return 'success';
      case 'In Review': return 'secondary';
      case 'Pending': return 'outline';
      case 'Archived': return 'default';
      default: return 'default';
    }
  }

  const uploaderImage = getPlaceholderImage(document.uploader.avatarUrl);

  return (
    <div className="grid lg:grid-cols-2 gap-6 h-full">
        <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
                <Badge variant={statusVariant(document.status) as any} className="w-fit">{document.status}</Badge>
                <h1 className="text-3xl font-bold">{document.name}</h1>
                <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
                    <div className="flex items-center gap-2">
                        <Avatar className="h-6 w-6">
                            <AvatarImage src={uploaderImage?.imageUrl} data-ai-hint={uploaderImage?.imageHint} />
                            <AvatarFallback>{document.uploader.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <span>{document.uploader.name}</span>
                    </div>
                    <span>•</span>
                    <span>Uploaded on {new Date(document.uploadedAt).toLocaleDateString()}</span>
                    <span>•</span>
                    <span>{document.department} Department</span>
                </div>
            </div>
            <DocumentViewer content={document.content} />
        </div>
        <div>
            <AiAnalysis document={document} />
        </div>
    </div>
  );
}
