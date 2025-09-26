'use server';
/**
 * @fileOverview A flow to perform semantic search on documents.
 *
 * - searchDocuments - A function that takes a query and returns matching documents.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { createClient } from '@/lib/supabase/server';
import { generateEmbedding } from './generate-embedding';
import type { Document } from '@/lib/types';

const SearchDocumentsInputSchema = z.object({
  query: z.string().describe('The search query.'),
});
export type SearchDocumentsInput = z.infer<typeof SearchDocumentsInputSchema>;

export async function searchDocuments(input: SearchDocumentsInput): Promise<Document[]> {
  return searchDocumentsFlow(input);
}

const searchDocumentsFlow = ai.defineFlow(
  {
    name: 'searchDocumentsFlow',
    inputSchema: SearchDocumentsInputSchema,
    outputSchema: z.any(), // Not strictly typed as we are returning raw db results
  },
  async (input) => {
    const supabase = createClient();
    
    // 1. Generate an embedding for the search query.
    const queryEmbedding = await generateEmbedding({ text: input.query });

    // 2. Query Supabase for similar documents using the embedding.
    const { data, error } = await supabase.rpc('match_documents', {
      query_embedding: queryEmbedding,
      match_threshold: 0.7, // Adjust this threshold as needed
      match_count: 10,
    });

    if (error) {
      console.error('Error matching documents:', error);
      throw new Error(`Failed to search documents: ${error.message}`);
    }

    return data;
  }
);
