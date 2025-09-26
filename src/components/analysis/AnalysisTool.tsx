'use client'

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Upload, Languages, ListTodo, FileText, Bot, ShieldCheck, BadgeCheck, BadgeX } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { analyzeDocument, type AnalysisResult } from '@/app/actions';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Checkbox } from '../ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { translateDocumentSummary } from '@/ai/flows/translate-document-summary';
import { Badge } from '../ui/badge';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';

export function AnalysisTool() {
    const [file, setFile] = useState<File | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
    const [fileName, setFileName] = useState('');
    // This tool is now for manual, one-off analysis. The primary upload flow handles auto-analysis.
    const [documentId, setDocumentId] = useState<string | null>('manual-analysis'); 
    const { toast } = useToast();

    const [translatedSummary, setTranslatedSummary] = useState<string | null>(null)
    const [targetLanguage, setTargetLanguage] = useState<string>("Spanish")
    const [isTranslating, setIsTranslating] = useState(false)

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = event.target.files?.[0];
        if (selectedFile) {
            setFile(selectedFile);
            setFileName(selectedFile.name);
            setAnalysisResult(null); 
        }
    };

    const handleAnalyze = async () => {
        if (!file) {
            toast({
                variant: 'destructive',
                title: 'No file selected',
                description: 'Please choose a file to analyze.',
            });
            return;
        }

        setIsAnalyzing(true);
        setAnalysisResult(null);
        setTranslatedSummary(null);

        const formData = new FormData();
        formData.append('file', file);
        // For manual analysis, we can pass a placeholder ID. 
        // The results are displayed but not saved to a specific document.
        // The `analyzeDocument` action will need to handle this gracefully if we want to save.
        // For now, we are just displaying the results.
        formData.append('documentId', documentId || 'manual-analysis');
        
        const result = await analyzeDocument(formData);

        if (result.error) {
            toast({
                variant: 'destructive',
                title: 'Analysis Failed',
                description: result.error,
            });
        } else if (result.data) {
            setAnalysisResult(result.data);
            toast({
                title: 'Analysis Complete',
                description: 'This is a manual analysis. Results are not saved to a document record.',
            });
        }
        
        setIsAnalyzing(false);
    };

    const handleTranslate = async () => {
      if (!analysisResult?.summary.summary) return;
      setIsTranslating(true);
      setTranslatedSummary(null);
      try {
          const result = await translateDocumentSummary({ text: analysisResult.summary.summary, language: targetLanguage });
          setTranslatedSummary(result.translatedText);
      } catch (error) {
          console.error("Translation failed:", error);
          setTranslatedSummary("Error: Could not translate summary.");
      } finally {
          setIsTranslating(false);
      }
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>Manual AI Analysis</CardTitle>
                <CardDescription>Upload a document for a one-off analysis. Results shown here are for review only and will not be saved to a document record.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div className="flex items-center gap-4">
                    <Input id="file" type="file" onChange={handleFileChange} className="hidden" accept=".txt,.md,.pdf,.doc,.docx,image/*"/>
                    <Label htmlFor="file">
                        <Button asChild variant="outline">
                            <div className='cursor-pointer'>
                                <Upload className="mr-2"/>
                                {fileName || 'Choose a document...'}
                            </div>
                        </Button>
                    </Label>
                    <Button onClick={handleAnalyze} disabled={!file || isAnalyzing}>
                        {isAnalyzing ? 'Analyzing...' : 'Analyze Document'}
                    </Button>
                </div>
            </CardContent>

            {isAnalyzing && <AnalysisSkeleton />}
            {analysisResult && <AnalysisResultDisplay result={analysisResult} handleTranslate={handleTranslate} isTranslating={isTranslating} targetLanguage={targetLanguage} setTargetLanguage={setTargetLanguage} translatedSummary={translatedSummary} />}

            {!isAnalyzing && !analysisResult && (
                 <CardFooter className="flex flex-col items-center justify-center text-center p-10 text-muted-foreground">
                    <Bot className="h-12 w-12 mb-4"/>
                    <p>Your document analysis will appear here.</p>
                </CardFooter>
            )}
        </Card>
    );
}

function AnalysisSkeleton() {
    return (
        <CardContent className="space-y-6 pt-6">
            <div className="space-y-2">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-[80%]" />
            </div>
            <div className="space-y-3">
                 <Skeleton className="h-5 w-40" />
                <div className="flex items-start gap-3"><Skeleton className="h-4 w-4 mt-1" /><Skeleton className="h-4 w-[80%]" /></div>
                <div className="flex items-start gap-3"><Skeleton className="h-4 w-4 mt-1" /><Skeleton className="h-4 w-[90%]" /></div>
            </div>
        </CardContent>
    )
}

function AnalysisResultDisplay({ result, handleTranslate, isTranslating, targetLanguage, setTargetLanguage, translatedSummary }: { result: AnalysisResult, handleTranslate: () => void, isTranslating: boolean, targetLanguage: string, setTargetLanguage: (lang: string) => void, translatedSummary: string | null}) {
    const confidenceBadgeVariant = (confidence: number) => {
        if (confidence > 0.8) return 'success';
        if (confidence > 0.5) return 'secondary';
        return 'destructive';
    }

    return (
        <CardContent>
            <Alert>
                <FileText className="h-4 w-4" />
                <AlertTitle>Suggested Department</AlertTitle>
                <AlertDescription className="flex items-center gap-2">
                    {result.category.department}
                    <Badge variant={confidenceBadgeVariant(result.category.confidence)}>
                       {(result.category.confidence * 100).toFixed(0)}% confidence
                    </Badge>
                </AlertDescription>
            </Alert>
            <Tabs defaultValue="summary" className="mt-6">
                <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="summary"><FileText className="mr-2" />Summary</TabsTrigger>
                    <TabsTrigger value="actions"><ListTodo className="mr-2" />Action Items</TabsTrigger>
                    <TabsTrigger value="verification"><ShieldCheck className="mr-2" />Verification</TabsTrigger>
                    <TabsTrigger value="translate"><Languages className="mr-2" />Translate</TabsTrigger>
                </TabsList>
                <TabsContent value="summary" className="mt-4 min-h-[100px] relative">
                    <p className="text-sm text-muted-foreground leading-relaxed">
                        {result.summary.summary}
                    </p>
                </TabsContent>
                <TabsContent value="actions" className="mt-4 min-h-[100px] relative">
                    <div className="space-y-4">
                        {result.actionableItems.actionableItems.length > 0 ? (
                            result.actionableItems.actionableItems.map((item, index) => (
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
                <TabsContent value="verification" className="mt-4 min-h-[100px] relative">
                    <div className="space-y-4">
                        <div className="flex items-center">
                            {result.verification.hasSignature ? <BadgeCheck className="h-5 w-5 text-green-500 mr-2" /> : <BadgeX className="h-5 w-5 text-red-500 mr-2" />}
                            <span className="text-sm font-medium">Signature Detected:</span>
                            <span className="text-sm text-muted-foreground ml-2">{result.verification.hasSignature ? 'Yes' : 'No'}</span>
                        </div>
                        {result.verification.hasSignature && result.verification.signatureDetails && (
                             <p className="text-xs text-muted-foreground pl-7">Details: {result.verification.signatureDetails}</p>
                        )}

                        <div className="flex items-center">
                            {result.verification.hasStamp ? <BadgeCheck className="h-5 w-5 text-green-500 mr-2" /> : <BadgeX className="h-5 w-5 text-red-500 mr-2" />}
                             <span className="text-sm font-medium">Stamp/Seal Detected:</span>
                            <span className="text-sm text-muted-foreground ml-2">{result.verification.hasStamp ? 'Yes' : 'No'}</span>
                        </div>
                         {result.verification.hasStamp && result.verification.stampDetails && (
                             <p className="text-xs text-muted-foreground pl-7">Details: {result.verification.stampDetails}</p>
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
                        <Languages className="mr-2" />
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
    )
}

// We need a Label component for the file input to work properly
import * as React from "react"
import * as LabelPrimitive from "@radix-ui/react-label"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const labelVariants = cva(
  "text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
)

const Label = React.forwardRef<
  React.ElementRef<typeof LabelPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof LabelPrimitive.Root> &
    VariantProps<typeof labelVariants>
>(({ className, ...props }, ref) => (
  <LabelPrimitive.Root
    ref={ref}
    className={cn(labelVariants(), className)}
    {...props}
  />
))
Label.displayName = LabelPrimitive.Root.displayName
