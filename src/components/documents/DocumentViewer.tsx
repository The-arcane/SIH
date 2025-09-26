import { Card, CardContent } from "@/components/ui/card"
import { ScrollArea } from "@/components/ui/scroll-area"

export function DocumentViewer({ content }: { content: string }) {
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
