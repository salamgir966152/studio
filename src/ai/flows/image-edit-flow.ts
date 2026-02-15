'use server';
/**
 * @fileOverview AI flow for image editing and background manipulation.
 * 
 * - editImage - Processes image modifications based on user instructions.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ImageEditInputSchema = z.object({
  imageBuffer: z.string().describe('Base64 encoded image data.'),
  prompt: z.string().describe('Instructions for editing (e.g., "remove background", "enhance to 4K style").'),
  mimeType: z.string().default('image/jpeg'),
});

const ImageEditOutputSchema = z.object({
  imageUrl: z.string().describe('The edited image as a base64 data URI.'),
});

export type ImageEditInput = z.infer<typeof ImageEditInputSchema>;
export type ImageEditOutput = z.infer<typeof ImageEditOutputSchema>;

export async function editImage(input: ImageEditInput): Promise<ImageEditOutput> {
  const { media } = await ai.generate({
    model: 'googleai/gemini-2.5-flash-image',
    prompt: [
      { media: { url: `data:${input.mimeType};base64,${input.imageBuffer}` } },
      { text: `You are a professional photo editor. Apply the following changes with 4K high-quality precision: ${input.prompt}. If the request is to remove background, ensure the subject is perfectly isolated on a clean, studio-quality background or transparency. Maintain high fidelity.` },
    ],
    config: {
      responseModalities: ['TEXT', 'IMAGE'],
    },
  });

  if (!media) {
    throw new Error('Failed to generate edited image');
  }

  return {
    imageUrl: media.url,
  };
}

export const imageEditFlow = ai.defineFlow(
  {
    name: 'imageEditFlow',
    inputSchema: ImageEditInputSchema,
    outputSchema: ImageEditOutputSchema,
  },
  async (input) => {
    return editImage(input);
  }
);
