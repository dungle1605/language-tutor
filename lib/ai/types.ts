export type TutorType = 'en' | 'fr';

export interface ChatMessage {
  role: 'user' | 'model';
  parts: [{ text: string }];
}
