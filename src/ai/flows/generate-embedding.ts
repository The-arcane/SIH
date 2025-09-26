'use server';
/**
 * @fileOverview A flow to generate text embeddings.
 *
 * - generateEmbedding - A function that generates a vector embedding for a given text.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateEmbeddingInputSchema = z.object({
  text: z.string().describe('The text to embed.'),
});
export type GenerateEmbeddingInput = z.infer<typeof GenerateEmbeddingInputSchema>;

export async function generateEmbedding(input: GenerateEmbeddingInput): Promise<number[]> {
  return generateEmbeddingFlow(input);
}

const generateEmbeddingFlow = ai.defineFlow(
  {
    name: 'generateEmbeddingFlow',
    inputSchema: GenerateEmbeddingInputSchema,
    outputSchema: z.array(z.number()),
  },
  async (input) => {
    const { embedding } = await ai.embed({
      model: 'googleai/text-embedding-004',
      text: input.text,
    });
    return embedding;
  }
);
