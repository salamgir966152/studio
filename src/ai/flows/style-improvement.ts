'use server';
/**
 * @fileOverview A Genkit flow for improving the writing style of text.
 *
 * - styleImprovement - A function that handles the text style improvement process.
 * - StyleImprovementInput - The input type for the styleImprovement function.
 * - StyleImprovementOutput - The return type for the styleImprovement function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const StyleImprovementInputSchema = z.object({
  text: z.string().describe('The text to be improved.'),
  style: z
    .string()
    .describe('The desired writing style (e.g., "concise", "formal", "engaging").'),
});
export type StyleImprovementInput = z.infer<typeof StyleImprovementInputSchema>;

const StyleImprovementOutputSchema = z.object({
  improvedText: z.string().describe('The text with improved writing style.'),
});
export type StyleImprovementOutput = z.infer<typeof StyleImprovementOutputSchema>;

export async function styleImprovement(input: StyleImprovementInput): Promise<StyleImprovementOutput> {
  return styleImprovementFlow(input);
}

const styleImprovementPrompt = ai.definePrompt({
  name: 'styleImprovementPrompt',
  input: {schema: StyleImprovementInputSchema},
  output: {schema: StyleImprovementOutputSchema},
  prompt: `You are an expert writing assistant specializing in improving text style.
Your goal is to revise the provided text to make it more {{{style}}}.

Here is the original text:
{{{text}}}

Please provide the revised text, focusing on making it more {{{style}}}.
Output your response in JSON format, with a single key 'improvedText' containing the revised text.`,
});

const styleImprovementFlow = ai.defineFlow(
  {
    name: 'styleImprovementFlow',
    inputSchema: StyleImprovementInputSchema,
    outputSchema: StyleImprovementOutputSchema,
  },
  async input => {
    const {output} = await styleImprovementPrompt(input);
    return output!;
  }
);
