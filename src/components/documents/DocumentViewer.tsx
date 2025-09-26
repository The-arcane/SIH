import { Card, CardContent } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"
import { Download, FileWarning } from "lucide-react"

type DocumentViewerProps = {
  content: string | null
  downloadUrl: string | null
  fileName: string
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

  return (
    <Card className="flex-1 flex items-center justify-center h-[calc(100vh-18rem)]">
      <div className="text-center p-6">
        <FileWarning className="mx-auto h-12 w-12 text-muted-foreground" />
        <h3 className="mt-4 text-lg font-medium">Preview not available</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          A preview for this file type is not supported.
        </p>
        {downloadUrl && (
          <Button asChild className="mt-6">
            <a href={downloadUrl} download={fileName}>
              <Download className="mr-2" />
              Download Document
            </a>
          </Button>
        )}
      </div>
    </Card>
  )
}
