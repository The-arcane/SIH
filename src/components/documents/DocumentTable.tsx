'use client';
import * as React from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import type { Document } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent } from '@/components/ui/card';
import { Search } from 'lucide-react';
import { getPlaceholderImage } from '@/lib/placeholder-images';

const statusVariant = (status: Document['status']) => {
    switch (status) {
      case 'Approved': return 'success';
      case 'In Review': return 'secondary';
      case 'Pending': return 'outline';
      case 'Archived': return 'default';
      default: return 'default';
    }
}

export function DocumentTable({ documents }: { documents: Document[] }) {
    const [filter, setFilter] = React.useState('');
    const [statusFilter, setStatusFilter] = React.useState('All');

    const filteredDocuments = documents.filter(doc => {
        const matchesSearch = doc.name.toLowerCase().includes(filter.toLowerCase()) || doc.department.toLowerCase().includes(filter.toLowerCase());
        const matchesStatus = statusFilter === 'All' || doc.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    return (
        <Card>
            <div className="p-4 flex items-center justify-between gap-2 flex-wrap">
                 <div className="relative flex-1 min-w-[250px]">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Search by name or department..." className="pl-8" value={filter} onChange={e => setFilter(e.target.value)} />
                </div>
                <Tabs defaultValue="All" onValueChange={setStatusFilter}>
                    <TabsList>
                        <TabsTrigger value="All">All</TabsTrigger>
                        <TabsTrigger value="Pending">Pending</TabsTrigger>
                        <TabsTrigger value="In Review">In Review</TabsTrigger>
                        <TabsTrigger value="Approved">Approved</TabsTrigger>
                    </TabsList>
                </Tabs>
            </div>
            <CardContent>
                <div className="rounded-md border">
                    <Table>
                        <TableHeader>
                            <TableRow>
                            <TableHead>Document Name</TableHead>
                            <TableHead className="hidden md:table-cell">Department</TableHead>
                            <TableHead className="hidden sm:table-cell">Status</TableHead>
                            <TableHead className="hidden lg:table-cell">Uploader</TableHead>
                            <TableHead className="text-right">Uploaded Date</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredDocuments.length > 0 ? filteredDocuments.map((doc) => {
                                const image = getPlaceholderImage(doc.uploader.avatarUrl);
                                return (
                                <TableRow key={doc.id}>
                                    <TableCell>
                                        <Link href={`/documents/${doc.id}`} className="font-medium hover:underline">{doc.name}</Link>
                                    </TableCell>
                                    <TableCell className="hidden md:table-cell">{doc.department}</TableCell>
                                    <TableCell className="hidden sm:table-cell">
                                    <Badge variant={statusVariant(doc.status)}>{doc.status}</Badge>
                                    </TableCell>
                                    <TableCell className="hidden lg:table-cell">
                                        <div className="flex items-center gap-2">
                                            <Avatar className="h-6 w-6">
                                                <AvatarImage src={image?.imageUrl} data-ai-hint={image?.imageHint} />
                                                <AvatarFallback>{doc.uploader.name.charAt(0)}</AvatarFallback>
                                            </Avatar>
                                            <span>{doc.uploader.name}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-right">{new Date(doc.uploaded_at).toLocaleDateString()}</TableCell>
                                </TableRow>
                            )}) : (
                                <TableRow>
                                    <TableCell colSpan={5} className="h-24 text-center">
                                    No documents found.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    );
}
