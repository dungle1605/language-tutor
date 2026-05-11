import type { ChatMessage, TutorType } from './ai/types';
import { getProvider } from './ai/providers';

// Re-export types that other files might be importing directly from gemini.ts
export type { TutorType, ChatMessage };
export { getOfflineResponse } from './ai/offline';
export { getSystemPrompt, ROOM_SYSTEM_PROMPTS } from './ai/prompts';

/**
 * AI Message Dispatcher
 * Sends conversation history to the appropriate AI provider (or offline fallback) and returns the response.
 */
export async function sendMessage(
  apiKey: string,
  history: ChatMessage[],
  userMessage: string,
  tutor: TutorType = 'fr'
): Promise<string> {
  const provider = getProvider(apiKey);
  
  if (!provider) {
    throw new Error('API Key is required to send messages to the AI. Use offline mode if you do not have one.');
  }

  return provider.sendMessage(history, userMessage, tutor);
}
