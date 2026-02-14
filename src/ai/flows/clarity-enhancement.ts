'use server';
/**
 * @fileOverview An AI agent for enhancing the clarity and readability of text.
 *
 * - enhanceClarity - A function that handles the text clarity enhancement process.
 * - ClarityEnhancementInput - The input type for the enhanceClarity function.
 * - ClarityEnhancementOutput - The return type for the enhanceClarity function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ClarityEnhancementInputSchema = z.object({
  text: z.string().describe('The text content to be enhanced for clarity and readability.'),
});
export type ClarityEnhancementInput = z.infer<typeof ClarityEnhancementInputSchema>;

const ClarityEnhancementOutputSchema = z.object({
  enhancedText: z.string().describe('The revised text with improved clarity and readability.'),
});
export type ClarityEnhancementOutput = z.infer<typeof ClarityEnhancementOutputSchema>;

export async function enhanceClarity(input: ClarityEnhancementInput): Promise<ClarityEnhancementOutput> {
  return clarityEnhancementFlow(input);
}

const clarityEnhancementPrompt = ai.definePrompt({
  name: 'clarityEnhancementPrompt',
  input: {schema: ClarityEnhancementInputSchema},
  output: {schema: ClarityEnhancementOutputSchema},
  prompt: `You are an expert editor specialized in improving text clarity and readability.
Your goal is to rephrase sentences or suggest alternative wordings to ensure the message is easily understood by readers.
Focus on conciseness, precision, and flow, while maintaining the original meaning.

Here is the text to enhance:

---
{{{text}}}
---

Provide the enhanced text, keeping in mind the need for clear and readable language.`,
});

const clarityEnhancementFlow = ai.defineFlow(
  {
    name: 'clarityEnhancementFlow',
    inputSchema: ClarityEnhancementInputSchema,
    outputSchema: ClarityEnhancementOutputSchema,
  },
  async input => {
    const {output} = await clarityEnhancementPrompt(input);
    return output!;
  }
);
