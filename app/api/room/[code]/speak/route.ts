import { NextRequest, NextResponse } from 'next/server';
import {
  getRoom,
  addMessage,
  updateParticipantResult,
  setCurrentPhrase,
} from '@/lib/room-store';
import { assessPronunciation } from '@/lib/pronunciation';
import { sendMessage, ROOM_SYSTEM_PROMPTS } from '@/lib/gemini';
import type { ChatMessage } from '@/lib/gemini';

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ code: string }> }
) {
  const { code } = await params;
  const { participantId, name, transcript } = await req.json() as {
    participantId: string;
    name: string;
    transcript: string;
  };

  if (!transcript?.trim()) {
    return NextResponse.json({ error: 'No transcript provided' }, { status: 400 });
  }

  const room = getRoom(code.toUpperCase());
  if (!room) {
    return NextResponse.json({ error: 'Room not found' }, { status: 404 });
  }

  // Assess pronunciation against current phrase (if any)
  let score: number | null = null;
  if (room.currentPhrase) {
    const result = assessPronunciation(room.currentPhrase, transcript);
    score = result.score;
  }

  // Update participant state
  updateParticipantResult(code.toUpperCase(), participantId, transcript, score);

  // Add participant message (this broadcasts)
  addMessage(code.toUpperCase(), {
    type: 'participant',
    participantId,
    participantName: name,
    text: transcript,
    score: score ?? undefined,
  });

  // Only call AI if there's an API key and room has enough participants
  if (room.apiKey?.trim() && room.participants.length >= 1) {
    try {
      const systemPrompt = ROOM_SYSTEM_PROMPTS[room.language];

      // Build context for AI
      const recentMessages = room.messages.slice(-10);
      const contextText = recentMessages
        .map((m) => {
          if (m.type === 'ai') return `Coach: ${m.text}`;
          if (m.type === 'participant') {
            const scoreStr = m.score != null ? ` (score: ${m.score}/100)` : '';
            return `${m.participantName}: "${m.text}"${scoreStr}`;
          }
          return `System: ${m.text}`;
        })
        .join('\n');

      const participantNames = room.participants.map((p) => p.name).join(', ');
      const phraseContext = room.currentPhrase
        ? `Current phrase to repeat: "${room.currentPhrase}"`
        : 'No phrase assigned yet.';

      const userPrompt =
        `Participants: ${participantNames}\n${phraseContext}\n\nRecent activity:\n${contextText}\n\n` +
        `${name} just said: "${transcript}"${score != null ? ` (pronunciation score: ${score}/100)` : ''}. ` +
        `Give brief feedback and${!room.currentPhrase ? ' assign a phrase for the group with [PHRASE: "..."].' : ' continue coaching.'}`;

      const history: ChatMessage[] = [
        { role: 'model', parts: [{ text: systemPrompt }] },
      ];

      const aiResponse = await sendMessage(room.apiKey, history, userPrompt, room.language);

      // Extract [PHRASE: "..."] if present
      const phraseMatch = /\[PHRASE:\s*"([^"]+)"\]/i.exec(aiResponse);
      if (phraseMatch) {
        setCurrentPhrase(code.toUpperCase(), phraseMatch[1]);
      }

      const displayText = aiResponse.replace(/\[PHRASE:\s*"[^"]+"\]/gi, '').trim();

      addMessage(code.toUpperCase(), {
        type: 'ai',
        text: displayText + (phraseMatch ? ` 🎯 Phrase: "${phraseMatch[1]}"` : ''),
      });
    } catch (err) {
      console.error('Room AI error:', err);
      // Don't fail the whole request if AI errors
    }
  }

  return NextResponse.json({ ok: true, score });
}
