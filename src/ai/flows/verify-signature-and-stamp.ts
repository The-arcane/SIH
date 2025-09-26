'use server';
/**
 * @fileOverview An AI agent for verifying signatures and stamps in a document.
 *
 * - verifySignatureAndStamp - A function that checks for the presence of a signature and stamp.
 * - VerifySignatureAndStampInput - The input type for the function.
 * - VerifySignatureAndStampOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const VerifySignatureAndStampInputSchema = z.object({
  documentDataUri: z
    .string()
    .describe(
      "A document file, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type VerifySignatureAndStampInput = z.infer<typeof VerifySignatureAndStampInputSchema>;

const VerifySignatureAndStampOutputSchema = z.object({
    hasSignature: z.boolean().describe('Whether a signature was detected in the document.'),
    signatureDetails: z.string().optional().describe('The name or text associated with the signature, if identifiable.'),
    hasStamp: z.boolean().describe('Whether an official stamp or seal was detected.'),
    stampDetails: z.string().optional().describe('The text or description of the stamp, if identifiable.'),
});
export type VerifySignatureAndStampOutput = z.infer<typeof VerifySignatureAndStampOutputSchema>;


export async function verifySignatureAndStamp(
  input: VerifySignatureAndStampInput
): Promise<VerifySignatureAndStampOutput> {
  return verifySignatureAndStampFlow(input);
}

const prompt = ai.definePrompt({
  name: 'verifySignatureAndStampPrompt',
  input: {schema: VerifySignatureAndStampInputSchema},
  output: {schema: VerifySignatureAndStampOutputSchema},
  prompt: `You are a document verification expert. Analyze the following document image to determine if it contains a handwritten signature and an official stamp or seal.

  Document:
  {{media url=documentDataUri}}

  Your task:
  1.  Detect if there is at least one handwritten signature. Set 'hasSignature' to true if found. If you can read the name on the signature, provide it in 'signatureDetails'.
  2.  Detect if there is an official stamp or seal (like a company seal, notary stamp, or government seal). Set 'hasStamp' to true if found. If you can read any text on the stamp, provide it in 'stampDetails'.
  3.  Return your findings in a valid JSON format.
  `,
});

const verifySignatureAndStampFlow = ai.defineFlow(
  {
    name: 'verifySignatureAndStampFlow',
    inputSchema: VerifySignatureAndStampInputSchema,
    outputSchema: VerifySignatureAndStampOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
