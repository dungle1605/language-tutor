'use server';

import { ChatMessage, TutorType, sendMessage } from '@/lib/gemini';

export async function generateTutorResponse(
  apiKey: string,
  history: ChatMessage[],
  userMessage: string,
  tutor: TutorType = 'fr'
): Promise<string> {
  return await sendMessage(apiKey, history, userMessage, tutor);
}
