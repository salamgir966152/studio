'use server';
/**
 * @fileOverview An AI agent for identifying and suggesting corrections for grammatical errors and spelling mistakes.
 *
 * - grammarAndSpellingCorrection - A function that handles the grammar and spelling correction process.
 * - GrammarAndSpellingCorrectionInput - The input type for the grammarAndSpellingCorrection function.
 * - GrammarAndSpellingCorrectionOutput - The return type for the grammarAndSpellingCorrection function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GrammarAndSpellingCorrectionInputSchema = z.object({
  text: z.string().describe('The text content to be corrected.'),
});
export type GrammarAndSpellingCorrectionInput = z.infer<
  typeof GrammarAndSpellingCorrectionInputSchema
>;

const GrammarAndSpellingCorrectionOutputSchema = z.object({
  corrections: z
    .array(
      z.object({
        original: z.string().describe('The original text snippet with an error.'),
        suggestion: z.string().describe('The suggested corrected text.'),
        reason: z
          .string()
          .describe('The reason for the correction (e.g., grammar, spelling, style).'),
      })
    )
    .describe('An array of identified corrections for grammar and spelling.'),
});
export type GrammarAndSpellingCorrectionOutput = z.infer<
  typeof GrammarAndSpellingCorrectionOutputSchema
>;

export async function grammarAndSpellingCorrection(
  input: GrammarAndSpellingCorrectionInput
): Promise<GrammarAndSpellingCorrectionOutput> {
  return grammarAndSpellingCorrectionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'grammarAndSpellingCorrectionPrompt',
  input: {schema: GrammarAndSpellingCorrectionInputSchema},
  output: {schema: GrammarAndSpellingCorrectionOutputSchema},
  prompt: `You are a highly skilled and meticulous proofreader and editor. Your task is to identify and correct any grammatical errors, spelling mistakes, punctuation issues, and stylistic inconsistencies in the provided text. Focus on making the writing professional, clear, and error-free.

For each identified error, provide the original problematic snippet, your suggested correction, and a brief reason for the change (e.g., "grammar," "spelling," "punctuation," or "style"). If there are no errors, return an empty array.

Text to correct: {{{text}}}`,
});

const grammarAndSpellingCorrectionFlow = ai.defineFlow(
  {
    name: 'grammarAndSpellingCorrectionFlow',
    inputSchema: GrammarAndSpellingCorrectionInputSchema,
    outputSchema: GrammarAndSpellingCorrectionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
