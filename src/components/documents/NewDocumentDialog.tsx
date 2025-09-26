'use client'

import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import type { Document } from '@/lib/types';
import { useRouter } from 'next/navigation';
import { createDocument } from '@/app/actions';

const departments: Document['department'][] = [
  'HR',
  'Legal',
  'Safety',
  'IT',
  'Finance',
  'Operations',
  'Marketing',
  'Sales',
  'Other',
];

type NewDocumentDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function NewDocumentDialog({
  open,
  onOpenChange,
}: NewDocumentDialogProps) {
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const { toast } = useToast();
  const router = useRouter();
  const formRef = React.useRef<HTMLFormElement>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);


  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);
    
    const formData = new FormData(event.currentTarget);
    const result = await createDocument(formData);

    if (result.error) {
        toast({
            title: 'Submission Failed',
            description: result.error,
            variant: 'destructive',
        });
    } else {
        toast({
          title: 'Document Uploaded & Analyzing',
          description:
            'Your document is being processed by the AI. It will appear in the list shortly.',
        });
        onOpenChange(false);
        // Reset the form for the next upload
        formRef.current?.reset();
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
        router.refresh(); 
    }

    setIsSubmitting(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[525px]">
        <form onSubmit={handleSubmit} ref={formRef}>
          <DialogHeader>
            <DialogTitle>Upload New Document</DialogTitle>
            <DialogDescription>
              Fill out the details below. The document will be automatically analyzed by AI after upload.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="name">Document Name</Label>
              <Input
                id="name"
                name="name"
                placeholder="e.g., Q2 2024 Financial Report"
                required
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="department">Initial Department</Label>
              <Select name="department" required>
                <SelectTrigger id="department">
                  <SelectValue placeholder="Select a department" />
                </SelectTrigger>
                <SelectContent>
                  {departments.map((dept) => (
                    <SelectItem key={dept} value={dept}>
                      {dept}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="documentFile">Document File</Label>
              <Input
                id="documentFile"
                name="documentFile"
                type="file"
                ref={fileInputRef}
                required
                accept=".txt,.md,.pdf,.doc,.docx,image/*"
                className="file:text-foreground"
              />
            </div>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </DialogClose>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Uploading & Analyzing...' : 'Submit Document'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
