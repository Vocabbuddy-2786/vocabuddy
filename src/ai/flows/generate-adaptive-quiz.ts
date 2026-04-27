'use server';
/**
 * @fileOverview A Genkit flow for generating an adaptive multiple-choice vocabulary quiz.
 *
 * - generateAdaptiveQuiz - A function that handles the generation of adaptive quizzes.
 * - GenerateAdaptiveQuizInput - The input type for the generateAdaptiveQuiz function.
 * - GenerateAdaptiveQuizOutput - The return type for the generateAdaptiveQuiz function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

// --- Input Schemas ---
const WordDetailSchema = z.object({
  word: z.string().describe('The vocabulary word.'),
  meaning: z.string().describe('The meaning of the word.'),
  example: z.string().describe('An example sentence using the word.'),
  pronunciation: z.string().describe('The pronunciation of the word.'),
  translations: z.object({
    french: z.string().describe('French translation.'),
    german: z.string().describe('German translation.'),
    spanish: z.string().describe('Spanish translation.'),
  }).describe('Translations of the word into different languages.'),
  difficulty: z.string().describe('The difficulty level of the word (e.g., Beginner, Intermediate, Advanced).'),
  category: z.string().describe('The category of the word (e.g., Everyday English, Business).'),
});

const GenerateAdaptiveQuizInputSchema = z.object({
  learnedWords: z.array(WordDetailSchema).describe('A list of words the user has learned with their full details.'),
  weakWords: z.array(z.string()).describe('Words the user has previously struggled with.'),
  numQuestions: z.number().default(5).describe('The number of questions to generate for the quiz.'),
});

export type GenerateAdaptiveQuizInput = z.infer<typeof GenerateAdaptiveQuizInputSchema>;

// --- Output Schemas ---
const QuizQuestionSchema = z.object({
  word: z.string().describe('The vocabulary word being tested.'),
  questionText: z.string().describe("The text of the multiple-choice question (e.g., 'What is the meaning of X?')."),
  options: z.array(z.string()).describe('An array of possible answers (including the correct one).'),
  correctAnswer: z.string().describe('The correct meaning for the word.'),
  difficulty: z.string().describe('The difficulty level of the word.'),
});

const GenerateAdaptiveQuizOutputSchema = z.object({
  questions: z.array(QuizQuestionSchema).describe('An array of adaptive multiple-choice questions.'),
});

export type GenerateAdaptiveQuizOutput = z.infer<typeof GenerateAdaptiveQuizOutputSchema>;

// --- Wrapper Function ---
export async function generateAdaptiveQuiz(input: GenerateAdaptiveQuizInput): Promise<GenerateAdaptiveQuizOutput> {
  return generateAdaptiveQuizFlow(input);
}

// --- Genkit Prompt Definition ---
const generateQuizPrompt = ai.definePrompt({
  name: 'generateQuizPrompt',
  input: {
    schema: z.object({
      selectedWordsData: z.array(WordDetailSchema).describe('Details of the words selected for quiz generation.'),
      numQuestions: z.number().describe('The number of questions to generate.'),
    }),
  },
  output: { schema: GenerateAdaptiveQuizOutputSchema },
  prompt: `You are an AI assistant specialized in creating adaptive vocabulary quizzes for a language learning application.
Your task is to generate a multiple-choice quiz based on the provided list of words.

For each question, ask for the meaning of the word. Generate 3 plausible incorrect options (distractors) and include the correct meaning as one of the options. Ensure the correct meaning is clearly identifiable.
Generate exactly {{numQuestions}} questions.

Here are the words for which you should generate questions (each word is an object with 'word', 'meaning', 'example', 'pronunciation', 'translations', 'difficulty', and 'category' fields):
{{{json selectedWordsData}}}

Return the quiz in a JSON array format, where each object represents a question.

Expected JSON format:
'json
{
  "questions": [
    {
      "word": "The vocabulary word being tested.",
      "questionText": "The text of the multiple-choice question (e.g., 'What is the meaning of X?').",
      "options": ["Option 1", "Option 2", "Option 3", "Option 4"], // Must include the correct answer
      "correctAnswer": "The correct meaning for the word.",
      "difficulty": "The difficulty level of the word."
    }
  ]
}
'
`,
});

// --- Genkit Flow Definition ---
const generateAdaptiveQuizFlow = ai.defineFlow(
  {
    name: 'generateAdaptiveQuizFlow',
    inputSchema: GenerateAdaptiveQuizInputSchema,
    outputSchema: GenerateAdaptiveQuizOutputSchema,
  },
  async (input) => {
    const { learnedWords, weakWords, numQuestions } = input;

    if (learnedWords.length === 0) {
      return { questions: [] };
    }

    const weakWordDetails = new Map<string, z.infer<typeof WordDetailSchema>>();
    const strongWordDetails = new Map<string, z.infer<typeof WordDetailSchema>>();

    for (const wordDetail of learnedWords) {
      if (weakWords.includes(wordDetail.word)) {
        weakWordDetails.set(wordDetail.word, wordDetail);
      } else {
        strongWordDetails.set(wordDetail.word, wordDetail);
      }
    }

    const selectedWords: z.infer<typeof WordDetailSchema>[] = [];

    // Prioritize weak words
    for (const [_, wordDetail] of weakWordDetails) {
      if (selectedWords.length < numQuestions) {
        selectedWords.push(wordDetail);
      } else {
        break;
      }
    }

    // Fill with strong words if needed
    for (const [_, wordDetail] of strongWordDetails) {
      if (selectedWords.length < numQuestions) {
        selectedWords.push(wordDetail);
      } else {
        break;
      }
    }

    // Shuffle and take up to `numQuestions` words
    const wordsForPrompt = selectedWords
      .sort(() => 0.5 - Math.random()) // Shuffle to randomize order, especially if weak words were added first
      .slice(0, numQuestions); // Take up to numQuestions

    if (wordsForPrompt.length === 0) {
      return { questions: [] }; // No words to make a quiz from
    }

    const { output } = await generateQuizPrompt({
      selectedWordsData: wordsForPrompt,
      numQuestions: wordsForPrompt.length, // Pass the actual number of words used to the prompt
    });

    if (!output) {
      throw new Error('Failed to generate quiz questions.');
    }

    return output;
  }
);
