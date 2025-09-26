import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getComplianceItems } from "@/lib/data";
import { Badge } from "@/components/ui/badge";
import type { ComplianceItem } from "@/lib/types";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export default async function CompliancePage() {
    const items = await getComplianceItems();

    const statusVariant = (status: ComplianceItem['status']) => {
        switch (status) {
          case 'Compliant': return 'success';
          case 'Pending': return 'secondary';
          case 'Overdue': return 'destructive';
          default: return 'default';
        }
    }
    return (
        <Card>
            <CardHeader>
                <CardTitle>Compliance Tracking</CardTitle>
                <CardDescription>Overview of regulatory deadlines and compliance status.</CardDescription>
            </CardHeader>
            <CardContent>
                <Suspense fallback={<Skeleton className="h-64" />}>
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
                        {items.map(item => (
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
                </Suspense>
            </CardContent>
        </Card>
    );
}
