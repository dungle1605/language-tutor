/**
 * In-memory room store for group practice sessions.
 * In production, replace with Redis or a database.
 */

import type { TutorType } from './gemini';

export interface Participant {
  id: string;
  name: string;
  lastTranscript: string | null;
  lastScore: number | null;
  joinedAt: number;
}

export interface RoomMessage {
  id: string;
  type: 'ai' | 'participant' | 'system';
  participantId?: string;
  participantName?: string;
  text: string;
  score?: number;
  timestamp: number;
}

export interface Room {
  code: string;
  language: TutorType;
  apiKey: string;
  participants: Participant[];
  currentPhrase: string | null;
  messages: RoomMessage[];
  createdAt: number;
}

// Module-level singletons (shared across requests in same Node.js process)
const rooms = new Map<string, Room>();
const sseClients = new Map<string, Set<(data: string) => void>>();

function generateCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export function createRoom(language: TutorType, apiKey: string): Room {
  let code: string;
  do {
    code = generateCode();
  } while (rooms.has(code));

  const room: Room = {
    code,
    language,
    apiKey,
    participants: [],
    currentPhrase: null,
    messages: [
      {
        id: crypto.randomUUID(),
        type: 'system',
        text: `Room created for ${language === 'fr' ? 'French' : 'English'} practice. Share code: ${code}`,
        timestamp: Date.now(),
      },
    ],
    createdAt: Date.now(),
  };
  rooms.set(code, room);
  return room;
}

export function getRoom(code: string): Room | null {
  return rooms.get(code) ?? null;
}

export function joinRoom(code: string, participantId: string, name: string): Room | null {
  const room = rooms.get(code);
  if (!room) return null;

  if (!room.participants.find((p) => p.id === participantId)) {
    room.participants.push({
      id: participantId,
      name,
      lastTranscript: null,
      lastScore: null,
      joinedAt: Date.now(),
    });
    addMessage(code, {
      type: 'system',
      text: `${name} joined the room.`,
    });
  }
  return room;
}

export function leaveRoom(code: string, participantId: string): void {
  const room = rooms.get(code);
  if (!room) return;

  const participant = room.participants.find((p) => p.id === participantId);
  if (!participant) return;

  room.participants = room.participants.filter((p) => p.id !== participantId);
  if (room.participants.length === 0) {
    rooms.delete(code);
    sseClients.delete(code);
    return;
  }

  addMessage(code, {
    type: 'system',
    text: `${participant.name} left the room.`,
  });
}

export function addMessage(
  code: string,
  msg: Omit<RoomMessage, 'id' | 'timestamp'>
): RoomMessage | null {
  const room = rooms.get(code);
  if (!room) return null;

  const full: RoomMessage = {
    ...msg,
    id: crypto.randomUUID(),
    timestamp: Date.now(),
  };
  room.messages.push(full);
  if (room.messages.length > 200) {
    room.messages = room.messages.slice(-200);
  }
  broadcast(code, room);
  return full;
}

export function updateParticipantResult(
  code: string,
  participantId: string,
  transcript: string,
  score: number | null
): void {
  const room = rooms.get(code);
  if (!room) return;
  const p = room.participants.find((p) => p.id === participantId);
  if (!p) return;
  p.lastTranscript = transcript;
  p.lastScore = score;
  // Broadcast is triggered separately when the message is added
}

export function setCurrentPhrase(code: string, phrase: string | null): void {
  const room = rooms.get(code);
  if (!room) return;
  room.currentPhrase = phrase;
}

export function subscribeToRoom(
  code: string,
  callback: (data: string) => void
): () => void {
  if (!sseClients.has(code)) {
    sseClients.set(code, new Set());
  }
  sseClients.get(code)!.add(callback);
  return () => {
    sseClients.get(code)?.delete(callback);
  };
}

function broadcast(code: string, room: Room): void {
  const clients = sseClients.get(code);
  if (!clients || clients.size === 0) return;
  const payload = JSON.stringify(sanitizeRoom(room));
  clients.forEach((cb) => {
    try {
      cb(payload);
    } catch {
      // Client disconnected — will be cleaned up on abort
    }
  });
}

/** Strip the apiKey before sending to clients */
function sanitizeRoom(room: Room): Omit<Room, 'apiKey'> {
  const { apiKey: _key, ...safe } = room;
  void _key;
  return safe;
}

export function getSanitizedRoom(code: string): Omit<Room, 'apiKey'> | null {
  const room = rooms.get(code);
  if (!room) return null;
  return sanitizeRoom(room);
}
