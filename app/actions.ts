'use server';

import { prisma } from '@/lib/prisma';
import { PronunciationResult } from '@/lib/pronunciation';
import { VocabCorrection } from '@/lib/vocabulary';


export async function createSession(): Promise<string> {
  const session = await prisma.session.create({
    data: {},
  });
  return session.id;
}

export async function saveTurn(data: {
  sessionId: string;
  role: 'user' | 'assistant';
  text: string;
  pronunciationResult?: PronunciationResult;
  corrections?: VocabCorrection[];
  repeatPhrase?: string;
}) {
  const { sessionId, role, text, pronunciationResult, corrections, repeatPhrase } = data;

  try {
    await prisma.turn.create({
      data: {
        sessionId,
        role,
        text,
        pronunciationResult: pronunciationResult as any ?? null,
        corrections: corrections as any ?? null,
        repeatPhrase,
      },
    });
  } catch (error) {
    console.error('Failed to save turn to DB:', error);
  }
}
