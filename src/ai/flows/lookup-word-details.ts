'use server';
/**
 * @fileOverview A Genkit flow for looking up comprehensive details about a word.
 *
 * - lookupWordDetails - A function that handles the word detail lookup process.
 * - LookupWordDetailsInput - The input type for the lookupWordDetails function.
 * - LookupWordDetailsOutput - The return type for the lookupWordDetails function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const LookupWordDetailsInputSchema = z.object({
  word: z.string().describe('The word for which to retrieve details.'),
});
export type LookupWordDetailsInput = z.infer<typeof LookupWordDetailsInputSchema>;

const LookupWordDetailsOutputSchema = z.object({
  word: z.string().describe('The word itself.'),
  meaning: z.string().describe('The definition or meaning of the word.'),
  example: z.string().describe('An example sentence demonstrating the usage of the word.'),
  pronunciation: z.string().describe('A phonetic transcription or description of how to pronounce the word.'),
  translations: z.object({
    french: z.string().describe('The French translation of the word.'),
    german: z.string().describe('The German translation of the word.'),
    spanish: z.string().describe('The Spanish translation of the word.'),
  }).describe('Translations of the word into other languages.'),
  difficulty: z.enum(['Beginner', 'Intermediate', 'Advanced']).describe('The difficulty level of the word.'),
  category: z.string().describe('The category to which the word belongs (e.g., Everyday English, Business, etc.).'),
});
export type LookupWordDetailsOutput = z.infer<typeof LookupWordDetailsOutputSchema>;

const lookupWordDetailsPrompt = ai.definePrompt({
  name: 'lookupWordDetailsPrompt',
  input: {schema: LookupWordDetailsInputSchema},
  output: {schema: LookupWordDetailsOutputSchema},
  prompt: `You are a highly knowledgeable linguistic assistant.
Given a word, provide its meaning, an example sentence, pronunciation, translations into French, German, and Spanish, its difficulty level, and a category. All output must be in the specified JSON format.

Word: {{{word}}}`,
});

const lookupWordDetailsFlow = ai.defineFlow(
  {
    name: 'lookupWordDetailsFlow',
    inputSchema: LookupWordDetailsInputSchema,
    outputSchema: LookupWordDetailsOutputSchema,
  },
  async (input) => {
    const {output} = await lookupWordDetailsPrompt(input);
    return output!;
  }
);

export async function lookupWordDetails(input: LookupWordDetailsInput): Promise<LookupWordDetailsOutput> {
  return lookupWordDetailsFlow(input);
}
