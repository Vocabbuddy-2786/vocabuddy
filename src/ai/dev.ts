import { config } from 'dotenv';
config();

import '@/ai/flows/lookup-word-details.ts';
import '@/ai/flows/generate-daily-vocab.ts';
import '@/ai/flows/generate-adaptive-quiz.ts';
import '@/ai/flows/ai-tutor-chat.ts';
