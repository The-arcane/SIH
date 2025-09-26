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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import type { Document } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Search, MoreHorizontal, FilePen, Share2, Trash2 } from 'lucide-react';
import { getPlaceholderImage } from '@/lib/placeholder-images';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '../ui/button';
import { performSearch } from '@/app/actions';
import { useDebounce } from '@/hooks/use-debounce';

const statusVariant = (status: Document['status']) => {
    switch (status) {
      case 'Approved': return 'success';
      case 'In Review': return 'secondary';
      case 'Pending': return 'outline';
      case 'Archived': return 'default';
      default: return 'default';
    }
}

export function DocumentTable({ documents: initialDocuments }: { documents: Document[] }) {
    const [searchTerm, setSearchTerm] = React.useState('');
    const [statusFilter, setStatusFilter] = React.useState('All');
    const [departmentFilter, setDepartmentFilter] = React.useState('All');
    const [isSearching, setIsSearching] = React.useState(false);
    const [filteredDocuments, setFilteredDocuments] = React.useState(initialDocuments);

    const debouncedSearchTerm = useDebounce(searchTerm, 300);
    
    const departments = ['All', ...Array.from(new Set(initialDocuments.map(d => d.department)))];

    React.useEffect(() => {
        const search = async () => {
            if (debouncedSearchTerm) {
                setIsSearching(true);
                const results = await performSearch(debouncedSearchTerm);
                // The search action returns a different shape, so we adapt it.
                const searchResults = results.map((r: any) => ({
                    ...r,
                    uploader: {
                        id: r.uploader_id,
                        name: r.uploader_name,
                        avatarUrl: r.uploader_avatar_url
                    }
                }))
                setFilteredDocuments(searchResults);
                setIsSearching(false);
            } else {
                setFilteredDocuments(initialDocuments);
            }
        };
        search();
    }, [debouncedSearchTerm, initialDocuments]);

    const finalDocuments = React.useMemo(() => {
       return filteredDocuments.filter(doc => {
            const matchesStatus = statusFilter === 'All' || doc.status === statusFilter;
            const matchesDepartment = departmentFilter === 'All' || doc.department === departmentFilter;
            // Search term is handled by the effect, so we only apply filters here
            return matchesStatus && matchesDepartment;
        });
    }, [filteredDocuments, statusFilter, departmentFilter]);


    return (
        <div className="space-y-4">
            <div className="p-4 flex items-center justify-between gap-2 flex-wrap bg-muted/50 rounded-lg">
                 <div className="relative flex-1 min-w-[200px]">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input placeholder="Semantic search for documents..." className="pl-8" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
                </div>
                 <div className="flex gap-2 flex-wrap">
                    <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Filter Department" />
                        </SelectTrigger>
                        <SelectContent>
                            {departments.map(dept => <SelectItem key={dept} value={dept}>{dept}</SelectItem>)}
                        </SelectContent>
                    </Select>
                     <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Filter Status" />
                        </SelectTrigger>
                        <SelectContent>
                             <SelectItem value="All">All Statuses</SelectItem>
                             <SelectItem value="Pending">Pending</SelectItem>
                             <SelectItem value="In Review">In Review</SelectItem>
                             <SelectItem value="Approved">Approved</SelectItem>
                             <SelectItem value="Archived">Archived</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>
            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                        <TableHead>Document Name</TableHead>
                        <TableHead className="hidden md:table-cell">Department</TableHead>
                        <TableHead className="hidden sm:table-cell">Status</TableHead>
                        <TableHead className="hidden lg:table-cell">Uploader</TableHead>
                        <TableHead className="hidden lg:table-cell text-right">Uploaded</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isSearching ? (
                             <TableRow>
                                <TableCell colSpan={6} className="h-24 text-center">
                                    Searching...
                                </TableCell>
                            </TableRow>
                        ) : finalDocuments.length > 0 ? finalDocuments.map((doc) => {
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
                                <TableCell className="hidden lg:table-cell text-right">{new Date(doc.uploaded_at).toLocaleDateString()}</TableCell>
                                 <TableCell className="text-right">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                        <Button variant="ghost" className="h-8 w-8 p-0">
                                            <span className="sr-only">Open menu</span>
                                            <MoreHorizontal className="h-4 w-4" />
                                        </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                            <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                                                <FilePen className="mr-2 h-4 w-4" />
                                                <span>Edit</span>
                                            </DropdownMenuItem>
                                            <DropdownMenuItem>
                                                <Share2 className="mr-2 h-4 w-4" />
                                                <span>Share</span>
                                            </DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem className="text-destructive focus:text-destructive">
                                                <Trash2 className="mr-2 h-4 w-4" />
                                                <span>Delete</span>
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        )}) : (
                            <TableRow>
                                <TableCell colSpan={6} className="h-24 text-center">
                                No documents found.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    );
}
