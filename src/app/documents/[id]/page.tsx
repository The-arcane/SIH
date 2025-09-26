import { AiAnalysis } from "@/components/documents/AiAnalysis";
import { DocumentViewer } from "@/components/documents/DocumentViewer";
import { getDocumentById, getDocumentContent, getDocumentPublicUrl } from "@/lib/data";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { Document } from "@/lib/types";
import { getPlaceholderImage } from "@/lib/placeholder-images";

export default async function DocumentDetailPage({ params }: { params: { id: string } }) {
  const document = await getDocumentById(params.id);
  
  if (!document) {
    notFound();
  }

  const isPreviewable = document.file_path.endsWith('.txt') || document.file_path.endsWith('.md');
  
  let documentContent: string | null = null;
  let publicURL: string | null = null;

  if (isPreviewable) {
    documentContent = await getDocumentContent(document.file_path);
  } else {
    publicURL = await getDocumentPublicUrl(document.file_path);
  }
  
  const statusVariant = (status: Document['status']) => {
    switch (status) {
      case 'Approved': return 'success';
      case 'In Review': return 'secondary';
      case 'Pending': return 'outline';
      case 'Archived': return 'default';
    }
  }

  const uploaderImage = getPlaceholderImage(document.uploader.avatarUrl);

  return (
    <div className="grid lg:grid-cols-2 gap-6 h-full">
        <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
                <Badge variant={statusVariant(document.status)} className="w-fit">{document.status}</Badge>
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
                    <span>Uploaded on {new Date(document.uploaded_at).toLocaleDateString()}</span>
                    <span>•</span>
                    <span>{document.department} Department</span>
                </div>
            </div>
            <DocumentViewer 
                content={documentContent} 
                downloadUrl={publicURL} 
                fileName={document.name}
            />
        </div>
        <div>
            <AiAnalysis document={document} content={documentContent || ''} />
        </div>
    </div>
  );
}
