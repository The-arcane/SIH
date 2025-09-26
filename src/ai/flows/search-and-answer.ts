'use server';

/**
 * @fileOverview A flow to perform Retrieval-Augmented Generation (RAG) over the document base.
 *
 * - searchAndAnswer - A function that takes a user query, finds relevant documents, and generates a synthesized answer.
 * - SearchAndAnswerInput - The input type for the searchAndAnswer function.
 * - SearchAndAnswerOutput - The return type for the searchAndAnswer function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {searchDocuments} from './search-documents';

const SearchAndAnswerInputSchema = z.object({
  query: z.string().describe('The user\'s question or search query.'),
});
export type SearchAndAnswerInput = z.infer<typeof SearchAndAnswerInputSchema>;

const SearchAndAnswerOutputSchema = z.object({
  answer: z
    .string()
    .describe('A comprehensive, synthesized answer to the user\'s query based on the provided document context.'),
  sources: z
    .array(
      z.object({
        id: z.string(),
        name: z.string(),
        url: z.string(),
      })
    )
    .describe('A list of the document sources used to generate the answer.'),
});
export type SearchAndAnswerOutput = z.infer<typeof SearchAndAnswerOutputSchema>;

export async function searchAndAnswer(input: SearchAndAnswerInput): Promise<SearchAndAnswerOutput> {
  return searchAndAnswerFlow(input);
}

const ragPrompt = ai.definePrompt({
  name: 'ragPrompt',
  input: {
    schema: z.object({
      query: z.string(),
      context: z.array(z.string()),
    }),
  },
  output: {
    schema: z.object({
        answer: z.string(),
    }),
  },
  prompt: `You are an expert AI assistant for SMARTDOC, an intelligent document management system. Your task is to answer a user's question based on the provided document context.

  User's Question:
  "{{{query}}}"

  Document Context:
  {{#each context}}
  - {{{this}}}
  {{/each}}

  Your Answer:
  Based on the provided documents, synthesize a clear and concise answer to the user's question. If the documents do not contain enough information to answer the question, state that you could not find a definitive answer in the knowledge base. Do not make up information.
  `,
});

const searchAndAnswerFlow = ai.defineFlow(
  {
    name: 'searchAndAnswerFlow',
    inputSchema: SearchAndAnswerInputSchema,
    outputSchema: SearchAndAnswerOutputSchema,
  },
  async input => {
    // 1. Search for relevant documents
    const relevantDocs = await searchDocuments({query: input.query});

    if (!relevantDocs || relevantDocs.length === 0) {
      return {
        answer: "I couldn't find any relevant documents in the knowledge base to answer your question.",
        sources: [],
      };
    }

    // 2. Prepare the context for the RAG prompt
    const context = relevantDocs.map(
      doc => `Document: "${doc.name}"\nSummary: ${doc.summary}`
    );

    // 3. Generate the answer using the context
    const { output } = await ragPrompt({
      query: input.query,
      context,
    });
    
    if (!output) {
      return {
        answer: "I was unable to generate an answer based on the search results.",
        sources: []
      }
    }


    // 4. Format the sources for the final output
    const sources = relevantDocs.map(doc => ({
      id: doc.id,
      name: doc.name,
      url: `/documents/${doc.id}`,
    }));

    return {
      answer: output.answer,
      sources,
    };
  }
);
