import { mockDocuments } from "@/lib/data"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"
import type { Document } from "@/lib/types"

export function RecentDocuments() {
  const recentDocs = mockDocuments.slice(0, 5);

  const statusVariant = (status: Document['status']) => {
    switch (status) {
      case 'Approved': return 'success';
      case 'In Review': return 'secondary';
      case 'Pending': return 'outline';
      case 'Archived': return 'default';
      default: return 'default';
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Documents</CardTitle>
        <CardDescription>An overview of the latest documents added to the system.</CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Document</TableHead>
              <TableHead className="hidden sm:table-cell">Department</TableHead>
              <TableHead className="hidden md:table-cell">Status</TableHead>
              <TableHead className="text-right">Uploaded</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {recentDocs.map(doc => (
              <TableRow key={doc.id}>
                <TableCell>
                  <Link href={`/documents/${doc.id}`} className="font-medium hover:underline">{doc.name}</Link>
                </TableCell>
                <TableCell className="hidden sm:table-cell">{doc.department}</TableCell>
                <TableCell className="hidden md:table-cell">
                  <Badge variant={statusVariant(doc.status) as any}>{doc.status}</Badge>
                </TableCell>
                <TableCell className="text-right text-muted-foreground">{new Date(doc.uploadedAt).toLocaleDateString()}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
