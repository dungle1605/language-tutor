'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { getOfflineResponse, ChatMessage, TutorType } from '@/lib/gemini';
import { parseCorrections, updateStats, VocabStats, VocabCorrection } from '@/lib/vocabulary';
import { assessPronunciation, PronunciationResult } from '@/lib/pronunciation';
import { createSession, saveTurn, getSessionTurns } from '@/app/actions';
import { generateTutorResponse } from '@/app/ai-action';

export interface ConversationTurn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  pronunciationResult?: PronunciationResult;
  corrections?: VocabCorrection[];
  repeatPhrase?: string;
}

interface UseConversationOptions {
  apiKey: string;
  tutor: TutorType;
  onSpeak: (text: string) => Promise<void>;
}

const SESSION_KEY = 'language_tutor_session';

export function useConversation({ apiKey, tutor, onSpeak }: UseConversationOptions) {
  const [turns, setTurns] = useState<ConversationTurn[]>([]);
  const [vocabStats, setVocabStats] = useState<VocabStats>({ totalWords: 0, corrections: [], sessionScore: 100 });
  const [isThinking, setIsThinking] = useState(false);
  const [currentRepeatPhrase, setCurrentRepeatPhrase] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const historyRef = useRef<ChatMessage[]>([]);
  const sessionIdRef = useRef<string | null>(null);

  const extractRepeatPhrase = (text: string): string | null => {
    const match = /\[REPEAT:\s*"([^"]+)"\]/i.exec(text);
    return match ? match[1] : null;
  };

  const cleanDisplayText = (text: string): string => {
    return text
      .replace(/\[CORRECTION:\s*"[^"]+"\s*→\s*"[^"]+"\]/gi, '')
      .replace(/\[REPEAT:\s*"[^"]+"\]/gi, '')
      .trim();
  };

  const sendUserMessage = useCallback(
    async (transcript: string) => {
      setError(null);
      setIsThinking(true);

      // Pronunciation check: if there is a current repeat phrase, assess it
      let pronunciationResult: PronunciationResult | undefined;
      if (currentRepeatPhrase) {
        pronunciationResult = assessPronunciation(currentRepeatPhrase, transcript);
      }

      const userTurn: ConversationTurn = {
        id: crypto.randomUUID(),
        role: 'user',
        text: transcript,
        pronunciationResult,
      };
      setTurns((prev) => [...prev, userTurn]);

      if (sessionIdRef.current) {
        saveTurn({
          sessionId: sessionIdRef.current,
          role: 'user',
          text: transcript,
          pronunciationResult,
        });
      }

      try {
        let rawResponse: string;

        if (apiKey.trim()) {
          rawResponse = await generateTutorResponse(apiKey, historyRef.current, transcript, tutor);
        } else {
          rawResponse = getOfflineResponse(transcript, tutor);
        }

        // Parse structured markers
        const corrections = parseCorrections(rawResponse);
        const repeatPhrase = extractRepeatPhrase(rawResponse);
        const displayText = cleanDisplayText(rawResponse);
        
        // Ensure stats persist previous corrections too
        setVocabStats(prev => {
           const newStats = updateStats(corrections);
           return {
             ...newStats,
             totalWords: prev.totalWords + newStats.totalWords, // rough approximation or just let updateStats handle
             corrections: [...prev.corrections, ...newStats.corrections]
           };
        });
        
        if (repeatPhrase) setCurrentRepeatPhrase(repeatPhrase);
        else setCurrentRepeatPhrase(null);

        const assistantTurn: ConversationTurn = {
          id: crypto.randomUUID(),
          role: 'assistant',
          text: displayText,
          corrections,
          repeatPhrase: repeatPhrase ?? undefined,
        };
        setTurns((prev) => [...prev, assistantTurn]);

        if (sessionIdRef.current) {
          saveTurn({
            sessionId: sessionIdRef.current,
            role: 'assistant',
            text: displayText,
            corrections,
            repeatPhrase: repeatPhrase ?? undefined,
          });
        }

        // Update history for next API call
        historyRef.current = [
          ...historyRef.current,
          { role: 'user', parts: [{ text: transcript }] },
          { role: 'model', parts: [{ text: rawResponse }] },
        ];

        // Speak the clean text (no markers)
        await onSpeak(displayText + (repeatPhrase ? ` Please repeat after me: ${repeatPhrase}` : ''));
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unknown error';
        setError(msg);
      } finally {
        setIsThinking(false);
      }
    },
    [apiKey, tutor, currentRepeatPhrase, onSpeak]
  );

  const startConversation = useCallback(async () => {
    try {
      const existingSid = localStorage.getItem(SESSION_KEY);
      
      if (existingSid) {
        const existingTurns = await getSessionTurns(existingSid);
        
        if (existingTurns && existingTurns.length > 0) {
          sessionIdRef.current = existingSid;
          
          const loadedTurns: ConversationTurn[] = existingTurns.map(t => ({
            id: t.id,
            role: t.role,
            text: t.text,
            pronunciationResult: t.pronunciationResult as any,
            corrections: t.corrections as any,
            repeatPhrase: t.repeatPhrase || undefined,
          }));
          
          setTurns(loadedTurns);
          
          // Reconstruct historyRef and vocabStats
          const newHistory: ChatMessage[] = [];
          let loadedCorrections: VocabCorrection[] = [];
          
          for (const t of loadedTurns) {
             // For the API history, we just reconstruct the basic text. 
             // The model originally replied with markers, but we only have clean text in DB. 
             // That's usually fine for context.
             if (t.role === 'user') {
               newHistory.push({ role: 'user', parts: [{ text: t.text }] });
             } else {
               newHistory.push({ role: 'model', parts: [{ text: t.text }] });
               if (t.corrections) {
                 loadedCorrections = [...loadedCorrections, ...t.corrections];
               }
             }
          }
          
          historyRef.current = newHistory;
          
          if (loadedCorrections.length > 0) {
             setVocabStats({
               totalWords: 0, // approximation
               corrections: loadedCorrections,
               sessionScore: Math.max(0, 100 - (loadedCorrections.length * 5))
             });
          }
          
          return; // Session successfully loaded
        }
      }

      // If no session exists or it was empty, create new
      const sid = await createSession();
      sessionIdRef.current = sid;
      localStorage.setItem(SESSION_KEY, sid);

      const greeting = tutor === 'fr'
        ? "Bonjour ! Je m'appelle Amélie, votre tutrice de français. Je suis ravie de vous rencontrer ! 😊 Comment vous appelez-vous, et comment vous sentez-vous aujourd'hui ?"
        : "Hello! I'm Luna, your English tutor. I'm so happy to meet you today! 😊 What's your name, and how are you feeling today?";
      const turn: ConversationTurn = {
        id: crypto.randomUUID(),
        role: 'assistant',
        text: greeting,
      };
      
      setTurns([turn]);
      historyRef.current = [{ role: 'model', parts: [{ text: greeting }] }];

      saveTurn({
        sessionId: sid,
        role: 'assistant',
        text: greeting,
      });

      await onSpeak(greeting);
    } catch (err) {
      console.error('Failed to start conversation:', err);
      setError('Could not connect to the database to start a session.');
    }
  }, [onSpeak, tutor]);

  const resetConversation = useCallback(() => {
    localStorage.removeItem(SESSION_KEY);
    setTurns([]);
    historyRef.current = [];
    sessionIdRef.current = null;
    setCurrentRepeatPhrase(null);
    setVocabStats({ totalWords: 0, corrections: [], sessionScore: 100 });
    setError(null);
  }, []);

  return {
    turns,
    vocabStats,
    isThinking,
    currentRepeatPhrase,
    error,
    sendUserMessage,
    startConversation,
    resetConversation,
  };
}
