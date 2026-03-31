'use client';

import { useEffect, useState, useRef, useCallback } from 'react';
import type { TutorType } from '@/lib/gemini';

export interface RoomParticipant {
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

export interface RoomState {
  code: string;
  language: TutorType;
  participants: RoomParticipant[];
  currentPhrase: string | null;
  messages: RoomMessage[];
  createdAt: number;
}

interface UseRoomOptions {
  code: string;
  participantId: string;
  participantName: string;
}

export function useRoom({ code, participantId, participantName }: UseRoomOptions) {
  const [room, setRoom] = useState<RoomState | null>(null);
  const [connected, setConnected] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const esRef = useRef<EventSource | null>(null);
  const joinedRef = useRef(false);

  // Join room and start SSE
  useEffect(() => {
    if (!code || !participantId || !participantName) return;

    let es: EventSource;

    const join = async () => {
      if (joinedRef.current) return;
      joinedRef.current = true;

      try {
        const res = await fetch(`/api/room/${code}/join`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ participantId, name: participantName }),
        });
        if (!res.ok) {
          const d = await res.json().catch(() => ({}));
          setError(d.error ?? 'Could not join room.');
          return;
        }

        // Connect SSE
        es = new EventSource(`/api/room/${code}/stream`);
        esRef.current = es;

        es.onopen = () => setConnected(true);

        es.onmessage = (evt) => {
          try {
            const data = JSON.parse(evt.data);
            if (data.error) {
              setError(data.error);
              es.close();
              return;
            }
            setRoom(data as RoomState);
          } catch {}
        };

        es.onerror = () => {
          setConnected(false);
          // Browser will auto-reconnect
        };
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Connection failed.');
      }
    };

    join();

    return () => {
      esRef.current?.close();
      esRef.current = null;
    };
  }, [code, participantId, participantName]);

  // Leave room on unmount
  useEffect(() => {
    return () => {
      if (joinedRef.current) {
        navigator.sendBeacon(
          `/api/room/${code}/leave`,
          JSON.stringify({ participantId })
        );
      }
    };
  }, [code, participantId]);

  const sendTranscript = useCallback(
    async (transcript: string): Promise<number | null> => {
      try {
        const res = await fetch(`/api/room/${code}/speak`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ participantId, name: participantName, transcript }),
        });
        if (!res.ok) return null;
        const d = await res.json();
        return d.score ?? null;
      } catch {
        return null;
      }
    },
    [code, participantId, participantName]
  );

  return { room, connected, error, sendTranscript };
}
