import { AnalysisTool } from "@/components/analysis/AnalysisTool";

export default function AnalysisPage() {
    return (
        <div className="space-y-6">
            <div className="space-y-1">
                <h1 className="text-2xl font-bold">Document Analysis</h1>
                <p className="text-muted-foreground">Upload a document to get instant AI-powered insights, summaries, and action items.</p>
            </div>
            <AnalysisTool />
        </div>
    );
}
