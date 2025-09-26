'use server';
/**
 * @fileOverview A document categorization AI agent.
 *
 * - categorizeDocumentByDepartment - A function that categorizes a document by department.
 * - CategorizeDocumentByDepartmentInput - The input type for the categorizeDocumentByDepartment function.
 * - CategorizeDocumentByDepartmentOutput - The return type for the categorizeDocumentByDepartment function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const CategorizeDocumentByDepartmentInputSchema = z.object({
  documentText: z.string().describe('The text content of the document to categorize.'),
});
export type CategorizeDocumentByDepartmentInput = z.infer<typeof CategorizeDocumentByDepartmentInputSchema>;

const CategorizeDocumentByDepartmentOutputSchema = z.object({
  department: z
    .string()
    .describe(
      'The department to which the document belongs (e.g., HR, Legal, Safety).  If none of the listed departments are appropriate, return "Other".'
    ),
  confidence: z
    .number()
    .describe('A number between 0 and 1 indicating the confidence level of the categorization.'),
});
export type CategorizeDocumentByDepartmentOutput = z.infer<typeof CategorizeDocumentByDepartmentOutputSchema>;

export async function categorizeDocumentByDepartment(
  input: CategorizeDocumentByDepartmentInput
): Promise<CategorizeDocumentByDepartmentOutput> {
  return categorizeDocumentByDepartmentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'categorizeDocumentByDepartmentPrompt',
  input: {schema: CategorizeDocumentByDepartmentInputSchema},
  output: {schema: CategorizeDocumentByDepartmentOutputSchema},
  prompt: `You are an AI assistant that categorizes documents based on their content.  You must respond with valid JSON.

  Analyze the following document text and determine the most appropriate department for it. The possible departments are: HR, Legal, Safety, IT, Finance, Operations, Marketing, Sales, and Other.  If none of the listed departments are appropriate, return \"Other\".

  Document Text: {{{documentText}}}
  `,
});

const categorizeDocumentByDepartmentFlow = ai.defineFlow(
  {
    name: 'categorizeDocumentByDepartmentFlow',
    inputSchema: CategorizeDocumentByDepartmentInputSchema,
    outputSchema: CategorizeDocumentByDepartmentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
