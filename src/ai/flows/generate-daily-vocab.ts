'use server';
/**
 * @fileOverview This file defines a Genkit flow to generate 5 daily AI-powered vocabulary words.
 *
 * - generateDailyVocab - A function that handles the generation of daily vocabulary words.
 * - GenerateDailyVocabInput - The input type for the generateDailyVocab function.
 * - GenerateDailyVocabOutput - The return type for the generateDailyVocab function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const TranslationSchema = z.object({
  french: z.string().describe('The French translation of the word.'),
  german: z.string().describe('The German translation of the word.'),
  spanish: z.string().describe('The Spanish translation of the word.'),
});

const VocabWordSchema = z.object({
  word: z.string().describe('The vocabulary word.'),
  meaning: z.string().describe('The definition or meaning of the word.'),
  example: z.string().describe('An example sentence using the word.'),
  pronunciation: z
    .string()
    .describe('The phonetic pronunciation of the word (e.g., /prəˌnʌnsiˈeɪʃən/).'),
  translations: TranslationSchema,
  difficulty: z
    .enum(['Beginner', 'Intermediate', 'Advanced'])
    .describe('The difficulty level of the word. Must be one of: Beginner, Intermediate, or Advanced.'),
  category: z
    .string()
    .describe('The category of the word (e.g., Everyday English, Business, Academic, Tech, Nature, Travel, Art).'),
});

const GenerateDailyVocabInputSchema = z.object({});
export type GenerateDailyVocabInput = z.infer<typeof GenerateDailyVocabInputSchema>;

const GenerateDailyVocabOutputSchema = z.array(VocabWordSchema).length(5).describe('An array of 5 AI-generated vocabulary words.');
export type GenerateDailyVocabOutput = z.infer<typeof GenerateDailyVocabOutputSchema>;

const generateDailyVocabPrompt = ai.definePrompt({
  name: 'generateDailyVocabPrompt',
  input: {
    schema: GenerateDailyVocabInputSchema,
  },
  output: {
    schema: GenerateDailyVocabOutputSchema,
  },
  prompt: `You are an expert English vocabulary generator for a language learning app.
Your task is to generate 5 distinct and fresh vocabulary words suitable for daily learning.
For each word, provide:
- The word itself.
- Its meaning.
- An example sentence using the word.
- Its phonetic pronunciation.
- Translations into French, German, and Spanish.
- A difficulty level (choose from 'Beginner', 'Intermediate', or 'Advanced').
- A relevant category (e.g., 'Everyday English', 'Business', 'Academic', 'Nature', 'Travel', 'Technology', 'Art').

Ensure the words are varied in difficulty and category.
The output MUST be a JSON array containing 5 objects, each adhering strictly to the following structure:

[
  {
    "word": "word_here",
    "meaning": "meaning_here",
    "example": "example_sentence_here",
    "pronunciation": "/prəˌnʌnsiˈeɪʃən_here/",
    "translations": {
      "french": "french_translation_here",
      "german": "german_translation_here",
      "spanish": "spanish_translation_here"
    },
    "difficulty": "Beginner|Intermediate|Advanced",
    "category": "category_here"
  }
]
Generate exactly 5 words.`,
});

const generateDailyVocabFlow = ai.defineFlow(
  {
    name: 'generateDailyVocabFlow',
    inputSchema: GenerateDailyVocabInputSchema,
    outputSchema: GenerateDailyVocabOutputSchema,
  },
  async (input) => {
    const { output } = await generateDailyVocabPrompt(input);
    if (!output) {
      throw new Error('Failed to generate daily vocabulary words.');
    }
    return output;
  }
);

export async function generateDailyVocab(
  input: GenerateDailyVocabInput
): Promise<GenerateDailyVocabOutput> {
  return generateDailyVocabFlow(input);
}
