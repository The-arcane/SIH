'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { Document } from "@/lib/types"
import { Checkbox } from "@/components/ui/checkbox"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { translateDocumentSummary } from "@/ai/flows/translate-document-summary"
import { Skeleton } from "@/components/ui/skeleton"
import { Languages } from "lucide-react"

export function AiAnalysis({ document }: { document: Document }) {
  const [translatedSummary, setTranslatedSummary] = useState<string | null>(null)
  const [targetLanguage, setTargetLanguage] = useState<string>("Spanish")
  const [isTranslating, setIsTranslating] = useState(false)

  const handleTranslate = async () => {
    if (!document.summary) return
    setIsTranslating(true)
    try {
      const result = await translateDocumentSummary({ text: document.summary, language: targetLanguage })
      setTranslatedSummary(result.translatedText)
    } catch (error) {
      console.error("Translation failed:", error)
      setTranslatedSummary("Error: Could not translate summary.")
    } finally {
      setIsTranslating(false)
    }
  }

  return (
    <Card className="sticky top-20">
      <CardHeader>
        <CardTitle>AI Analysis</CardTitle>
        <CardDescription>Insights generated automatically from the document.</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="summary">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="summary">Summary</TabsTrigger>
            <TabsTrigger value="actions">Actions</TabsTrigger>
            <TabsTrigger value="translate">Translate</TabsTrigger>
          </TabsList>
          <TabsContent value="summary" className="mt-4">
            <p className="text-sm text-muted-foreground leading-relaxed">
              {document.summary || "No summary generated."}
            </p>
          </TabsContent>
          <TabsContent value="actions" className="mt-4">
            <div className="space-y-4">
              {document.actionable_items && document.actionable_items.length > 0 ? (
                document.actionable_items.map((item, index) => (
                    <div key={index} className="flex items-start gap-3">
                        <Checkbox id={`action-item-${index}`} className="mt-1" />
                        <label htmlFor={`action-item-${index}`} className="text-sm">{item}</label>
                    </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">No actionable items identified.</p>
              )}
            </div>
          </TabsContent>
          <TabsContent value="translate" className="mt-4 space-y-4">
            <div className="flex items-center gap-2">
              <Select value={targetLanguage} onValueChange={setTargetLanguage}>
                <SelectTrigger>
                  <SelectValue placeholder="Select language" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Spanish">Spanish</SelectItem>
                  <SelectItem value="French">French</SelectItem>
                  <SelectItem value="German">German</SelectItem>
                  <SelectItem value="Chinese">Chinese</SelectItem>
                  <SelectItem value="Hindi">Hindi</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={handleTranslate} disabled={isTranslating}>
                <Languages className="mr-2 h-4 w-4" />
                {isTranslating ? "Translating..." : "Translate"}
              </Button>
            </div>
            {isTranslating && (
                <div className="space-y-2">
                    <Skeleton className="h-4 w-[80%]" />
                    <Skeleton className="h-4 w-[90%]" />
                    <Skeleton className="h-4 w-[70%]" />
                </div>
            )}
            {translatedSummary && !isTranslating && (
              <div className="p-4 bg-muted/50 rounded-md">
                 <p className="text-sm text-muted-foreground leading-relaxed">{translatedSummary}</p>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  )
}
