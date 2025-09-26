'use server';

/**
 * @fileOverview This file defines a Genkit flow for translating document summaries into a specified language.
 *
 * - translateDocumentSummary - A function that translates a document summary.
 * - TranslateDocumentSummaryInput - The input type for the translateDocumentSummary function.
 * - TranslateDocumentSummaryOutput - The return type for the translateDocumentSummary function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TranslateDocumentSummaryInputSchema = z.object({
  text: z.string().describe('The document summary to translate.'),
  language: z.string().describe('The target language for the translation.'),
});
export type TranslateDocumentSummaryInput = z.infer<
  typeof TranslateDocumentSummaryInputSchema
>;

const TranslateDocumentSummaryOutputSchema = z.object({
  translatedText: z
    .string()
    .describe('The translated document summary in the target language.'),
});
export type TranslateDocumentSummaryOutput = z.infer<
  typeof TranslateDocumentSummaryOutputSchema
>;

export async function translateDocumentSummary(
  input: TranslateDocumentSummaryInput
): Promise<TranslateDocumentSummaryOutput> {
  return translateDocumentSummaryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'translateDocumentSummaryPrompt',
  input: {schema: TranslateDocumentSummaryInputSchema},
  output: {schema: TranslateDocumentSummaryOutputSchema},
  prompt: `Translate the following text into {{language}}:\n\n{{text}}`,
});

const translateDocumentSummaryFlow = ai.defineFlow(
  {
    name: 'translateDocumentSummaryFlow',
    inputSchema: TranslateDocumentSummaryInputSchema,
    outputSchema: TranslateDocumentSummaryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
