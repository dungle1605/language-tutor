import { NextRequest, NextResponse } from 'next/server';
import { joinRoom } from '@/lib/room-store';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;
  const { participantId, name } = await req.json() as { participantId: string; name: string };

  if (!participantId || !name?.trim()) {
    return NextResponse.json({ error: 'participantId and name are required' }, { status: 400 });
  }

  const room = joinRoom(code.toUpperCase(), participantId, name.trim());
  if (!room) {
    return NextResponse.json({ error: 'Room not found' }, { status: 404 });
  }

  return NextResponse.json({ ok: true, language: room.language });
}
