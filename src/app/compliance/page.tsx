import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getComplianceItems } from "@/lib/data";
import { Badge } from "@/components/ui/badge";
import type { ComplianceItem } from "@/lib/types";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle } from "lucide-react";

// Mock data to display until the database is populated
const mockComplianceItems: ComplianceItem[] = [
    { id: '1', regulation: 'ISO 27001 Audit', due_date: new Date(new Date().getFullYear(), 10, 15).toISOString(), status: 'Pending', owner: 'IT Department' },
    { id: '2', regulation: 'Fire Safety Drill Q4', due_date: new Date(new Date().getFullYear(), 11, 1).toISOString(), status: 'Compliant', owner: 'Safety Department' },
    { id: '3', regulation: 'Financial Report Submission', due_date: new Date(new Date().getFullYear(), 8, 30).toISOString(), status: 'Overdue', owner: 'Finance Department' },
    { id: '4', regulation: 'HR Policy Review', due_date: new Date(new Date().getFullYear() + 1, 0, 20).toISOString(), status: 'Pending', owner: 'HR Department' },
];


async function ComplianceData() {
    const items = await getComplianceItems();
    const displayItems = items.length > 0 ? items : mockComplianceItems;

    const statusVariant = (status: ComplianceItem['status']) => {
        switch (status) {
          case 'Compliant': return 'success';
          case 'Pending': return 'secondary';
          case 'Overdue': return 'destructive';
          default: return 'default';
        }
    }
    
    if (displayItems.length === 0) {
        return (
             <div className="flex flex-col items-center justify-center text-center p-10 text-muted-foreground">
                <AlertCircle className="h-12 w-12 mb-4"/>
                <h3 className="text-lg font-semibold">No Compliance Items Found</h3>
                <p className="text-sm">Once you add compliance data to your database, it will appear here.</p>
            </div>
        )
    }

    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Regulation</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Owner</TableHead>
                    <TableHead className="text-right">Status</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {displayItems.map(item => (
                    <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.regulation}</TableCell>
                        <TableCell>{new Date(item.due_date).toLocaleDateString()}</TableCell>
                        <TableCell>{item.owner}</TableCell>
                        <TableCell className="text-right">
                            <Badge variant={statusVariant(item.status) as any}>{item.status}</Badge>
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    )
}

export default async function CompliancePage() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Compliance Tracking</CardTitle>
                <CardDescription>Overview of regulatory deadlines and compliance status.</CardDescription>
            </CardHeader>
            <CardContent>
                <Suspense fallback={<Skeleton className="h-64" />}>
                  <ComplianceData />
                </Suspense>
            </CardContent>
        </Card>
    );
}