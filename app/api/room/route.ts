import { NextRequest, NextResponse } from 'next/server';
import { createRoom } from '@/lib/room-store';
import type { TutorType } from '@/lib/gemini';

export async function POST(req: NextRequest) {
  try {
    const { language, apiKey } = await req.json() as { language: TutorType; apiKey?: string };
    if (!language || (language !== 'en' && language !== 'fr')) {
      return NextResponse.json({ error: 'Invalid language' }, { status: 400 });
    }

    const room = createRoom(language, apiKey ?? '');
    const participantId = crypto.randomUUID();

    // Room creator will join after redirect — just return the code
    return NextResponse.json({ code: room.code, participantId });
  } catch {
    return NextResponse.json({ error: 'Failed to create room' }, { status: 500 });
  }
}
