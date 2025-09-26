// src/ai/flows/identify-actionable-items.ts
'use server';

/**
 * @fileOverview Identifies and extracts actionable items from documents.
 *
 * - identifyActionableItems - A function that processes a document and returns a list of actionable items.
 * - IdentifyActionableItemsInput - The input type for the identifyActionableItems function.
 * - IdentifyActionableItemsOutput - The return type for the identifyActionableItems function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const IdentifyActionableItemsInputSchema = z.object({
  documentDataUri: z
    .string()
    .describe(
      "A document file, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type IdentifyActionableItemsInput = z.infer<
  typeof IdentifyActionableItemsInputSchema
>;

const IdentifyActionableItemsOutputSchema = z.object({
  actionableItems: z
    .array(z.string())
    .describe('A list of actionable items extracted from the document.'),
});
export type IdentifyActionableItemsOutput = z.infer<
  typeof IdentifyActionableItemsOutputSchema
>;

export async function identifyActionableItems(
  input: IdentifyActionableItemsInput
): Promise<IdentifyActionableItemsOutput> {
  return identifyActionableItemsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'identifyActionableItemsPrompt',
  input: {schema: IdentifyActionableItemsInputSchema},
  output: {schema: IdentifyActionableItemsOutputSchema},
  prompt: `You are an AI assistant tasked with identifying actionable items from a given document.

  Analyze the following document and extract all actionable items. Actionable items are specific tasks or steps that need to be taken as a result of the document's content.  Each item should be a clear, concise statement.

  Document:
  {{media url=documentDataUri}}

  Return the actionable items as a list of strings.
  Make sure the output is valid JSON.
  `,
});

const identifyActionableItemsFlow = ai.defineFlow(
  {
    name: 'identifyActionableItemsFlow',
    inputSchema: IdentifyActionableItemsInputSchema,
    outputSchema: IdentifyActionableItemsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
