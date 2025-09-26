'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import type { Document } from "@/lib/types"
import { Checkbox } from "@/components/ui/checkbox"
import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { translateDocumentSummary } from "@/ai/flows/translate-document-summary"
import { Skeleton } from "@/components/ui/skeleton"
import { Languages } from "lucide-react"
import { summarizeUploadedDocument } from "@/ai/flows/summarize-uploaded-document"
import { identifyActionableItems } from "@/ai/flows/identify-actionable-items"

type AiAnalysisProps = {
    document: Document;
    content: string | null;
}

export function AiAnalysis({ document, content }: AiAnalysisProps) {
  const [summary, setSummary] = useState(document.summary);
  const [actionableItems, setActionableItems] = useState(document.actionable_items);
  const [translatedSummary, setTranslatedSummary] = useState<string | null>(null)
  const [targetLanguage, setTargetLanguage] = useState<string>("Spanish")
  const [isTranslating, setIsTranslating] = useState(false)
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    setSummary(document.summary);
    setActionableItems(document.actionable_items);

    if (document.status === 'Pending' && content && !summary && !isAnalyzing) {
        handleReanalyze();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [document, content, summary]);

  const handleReanalyze = async () => {
    if (!content) {
        setSummary("Preview not available for this file type. Analysis requires text content.");
        return;
    }

    setIsAnalyzing(true);
    setSummary(undefined); 
    setActionableItems(undefined); 
    setTranslatedSummary(null);

    try {
        // Run summarization and action item extraction in parallel
        const [summaryResult, actionsResult] = await Promise.all([
            summarizeUploadedDocument({ documentContent: content }),
            identifyActionableItems({ documentText: content })
        ]);
        
        setSummary(summaryResult.summary);
        setActionableItems(actionsResult.actionableItems);
        
        // Here you would typically save the results to your database
        // await updateDocumentInDb(document.id, { 
        //   summary: summaryResult.summary, 
        //   actionable_items: actionsResult.actionableItems,
        //   status: 'In Review' 
        // });

    } catch (error) {
        console.error("Analysis failed:", error);
        setSummary("Error: Could not generate analysis.");
        setActionableItems([]);
    } finally {
        setIsAnalyzing(false);
    }
  }

  const handleTranslate = async () => {
    if (!summary) return
    setIsTranslating(true)
    setTranslatedSummary(null);
    try {
      const result = await translateDocumentSummary({ text: summary, language: targetLanguage })
      setTranslatedSummary(result.translatedText)
    } catch (error) {
      console.error("Translation failed:", error)
      setTranslatedSummary("Error: Could not translate summary.")
    } finally {
      setIsTranslating(false)
    }
  }

  const analysisInProgress = isAnalyzing || (summary === undefined && document.status === 'Pending');

  return (
    <Card className="sticky top-20">
      <CardHeader>
        <div className="flex justify-between items-center">
            <div>
                <CardTitle>AI Analysis</CardTitle>
                <CardDescription>Insights generated automatically from the document.</CardDescription>
            </div>
            <Button onClick={handleReanalyze} disabled={isAnalyzing || !content} size="sm">
                {isAnalyzing ? "Analyzing..." : (summary ? "Re-analyze" : "Analyze")}
            </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="summary">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="summary">Summary</TabsTrigger>
            <TabsTrigger value="actions">Actions</TabsTrigger>
            <TabsTrigger value="translate">Translate</TabsTrigger>
          </TabsList>
          <TabsContent value="summary" className="mt-4 min-h-[100px] relative">
             {analysisInProgress ? (
                <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-[80%]" />
                </div>
            ) : (
                <p className="text-sm text-muted-foreground leading-relaxed">
                {summary || "No summary available. Click 'Analyze' to generate one."}
                </p>
            )}
          </TabsContent>
          <TabsContent value="actions" className="mt-4 min-h-[100px] relative">
            <div className="space-y-4">
              {analysisInProgress ? (
                 <div className="space-y-3">
                    <div className="flex items-start gap-3"><Skeleton className="h-4 w-4 mt-1" /><Skeleton className="h-4 w-[80%]" /></div>
                    <div className="flex items-start gap-3"><Skeleton className="h-4 w-4 mt-1" /><Skeleton className="h-4 w-[90%]" /></div>
                </div>
              ) : actionableItems && actionableItems.length > 0 ? (
                actionableItems.map((item, index) => (
                    <div key={index} className="flex items-start gap-3">
                        <Checkbox id={`action-item-${index}`} className="mt-1" />
                        <label htmlFor={`action-item-${index}`} className="text-sm">{item}</label>
                    </div>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">
                    {summary ? "No actionable items identified." : "Analyze the document to identify action items."}
                </p>
              )}
            </div>
          </TabsContent>
          <TabsContent value="translate" className="mt-4 space-y-4">
            <div className="flex items-center gap-2">
              <Select value={targetLanguage} onValueChange={setTargetLanguage}>
                <SelectTrigger disabled={!summary || analysisInProgress}>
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
              <Button onClick={handleTranslate} disabled={isTranslating || !summary || analysisInProgress}>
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
