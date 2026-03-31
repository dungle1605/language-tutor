import { NextRequest, NextResponse } from 'next/server';
import { leaveRoom } from '@/lib/room-store';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;
  const { participantId } = await req.json() as { participantId: string };
  leaveRoom(code.toUpperCase(), participantId);
  return NextResponse.json({ ok: true });
}
