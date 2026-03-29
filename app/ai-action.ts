'use server';

import { ChatMessage, sendMessage } from '@/lib/gemini';

export async function generateTutorResponse(apiKey: string, history: ChatMessage[], userMessage: string): Promise<string> {
  return await sendMessage(apiKey, history, userMessage);
}
