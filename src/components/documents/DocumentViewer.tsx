import { Card, CardContent } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"
import { ExternalLink, FileWarning } from "lucide-react"
import Image from "next/image"

type DocumentViewerProps = {
  content: string | null
  downloadUrl: string | null
  fileName: string
}

const isImage = (fileName: string) => {
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'];
    return imageExtensions.some(ext => fileName.toLowerCase().endsWith(ext));
}


export function DocumentViewer({ content, downloadUrl, fileName }: DocumentViewerProps) {
  if (content) {
    return (
      <Card className="flex-1">
        <ScrollArea className="h-[calc(100vh-18rem)]">
          <CardContent className="p-6">
            <p className="whitespace-pre-wrap leading-relaxed">
              {content}
            </p>
          </CardContent>
        </ScrollArea>
      </Card>
    )
  }

  if (downloadUrl && isImage(fileName)) {
    return (
       <Card className="flex-1">
        <ScrollArea className="h-[calc(100vh-18rem)]">
          <CardContent className="p-6 flex items-center justify-center">
            <Image 
                src={downloadUrl} 
                alt={`Preview of ${fileName}`} 
                width={800} 
                height={1100}
                className="rounded-md object-contain"
            />
          </CardContent>
        </ScrollArea>
      </Card>
    )
  }

  return (
    <Card className="flex-1 flex items-center justify-center h-[calc(100vh-18rem)]">
      <div className="text-center p-6">
        <FileWarning className="mx-auto h-12 w-12 text-muted-foreground" />
        <h3 className="mt-4 text-lg font-medium">Preview not available</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          AI analysis will still be performed on the document content.
        </p>
        {downloadUrl && (
          <Button asChild className="mt-6">
            <a href={downloadUrl} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="mr-2" />
              View Original
            </a>
          </Button>
        )}
      </div>
    </Card>
  )
}
