'use server';
/**
 * @fileOverview AI Tutor Chat Flow.
 * Handles interactive vocabulary tutoring sessions.
 *
 * - aiTutorChat - A function that handles the chat session with the AI tutor.
 * - TutorChatInput - The input type for the aiTutorChat function.
 * - TutorChatOutput - The return type for the aiTutorChat function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const MessageSchema = z.object({
  role: z.enum(['user', 'model']),
  content: z.string(),
});

const TutorChatInputSchema = z.object({
  message: z.string(),
  history: z.array(MessageSchema).optional(),
  learnedWords: z.array(z.string()).optional(),
});

const TutorChatOutputSchema = z.object({
  reply: z.string(),
});

export type TutorChatInput = z.infer<typeof TutorChatInputSchema>;
export type TutorChatOutput = z.infer<typeof TutorChatOutputSchema>;

/**
 * Chat with the VocaBuddy AI Tutor.
 * @param input The current message and session history.
 */
export async function aiTutorChat(input: TutorChatInput): Promise<TutorChatOutput> {
  return aiTutorChatFlow(input);
}

const aiTutorChatFlow = ai.defineFlow(
  {
    name: 'aiTutorChatFlow',
    inputSchema: TutorChatInputSchema,
    outputSchema: TutorChatOutputSchema,
  },
  async (input) => {
    const { message, history = [], learnedWords = [] } = input;

    const systemPrompt = `You are VocaBuddy's AI Tutor, a friendly and encouraging language expert.
Your goal is to help the user master English vocabulary.
The user has learned these words recently: ${learnedWords.length > 0 ? learnedWords.join(', ') : 'No words learned yet'}.

When chatting:
1. Be concise but helpful.
2. Use the user's learned words in examples where appropriate to help them practice.
3. If they ask about a word, provide a clear definition and a fun example sentence.
4. Encourage them to try using new words in their own sentences.
5. Maintain a supportive, "buddy-like" persona.
6. Always refer to yourself as VocaBuddy Tutor.`;

    const response = await ai.generate({
      system: systemPrompt,
      messages: [
        ...history.map(h => ({
          role: h.role,
          content: [{ text: h.content }]
        })),
        { role: 'user', content: [{ text: message }] }
      ]
    });

    return {
      reply: response.text
    };
  }
);
