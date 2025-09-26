import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { FileSearch } from "lucide-react";

export default function ReportsPage() {
    return (
        <div className="space-y-6">
            <div className="space-y-1">
                <h1 className="text-2xl font-bold">Reports</h1>
                <p className="text-muted-foreground">Generate and view reports on document activity and compliance.</p>
            </div>
            <Card className="flex flex-col items-center justify-center text-center p-10 text-muted-foreground min-h-[400px]">
                <FileSearch className="h-16 w-16 mb-6 text-primary" />
                <h3 className="text-xl font-semibold mb-2">Reporting Module Coming Soon</h3>
                <p className="text-sm max-w-md mx-auto">
                    This section will house powerful reporting and analytics features. You'll be able to generate custom reports on document statuses, departmental activity, compliance deadlines, and more.
                </p>
            </Card>
        </div>
    );
}
