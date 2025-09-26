'use server';
import { config } from 'dotenv';
config();

import '@/ai/flows/identify-actionable-items.ts';
import '@/ai/flows/translate-document-summary.ts';
import '@/ai/flows/categorize-document-by-department.ts';
import '@/ai/flows/summarize-uploaded-document.ts';
import '@/ai/flows/generate-embedding.ts';
import '@/ai/flows/search-documents.ts';
import '@/ai/flows/verify-signature-and-stamp.ts';
import '@/ai/flows/search-and-answer.ts';
