'use client';

import { useState, useRef, useCallback } from 'react';

export type AvatarState = 'idle' | 'listening' | 'speaking';

interface UseSpeechOptions {
  lang?: string;
  onAvatarState?: (state: AvatarState) => void;
}

export function useSpeech({ lang = 'en-US', onAvatarState }: UseSpeechOptions = {}) {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const startListening = useCallback((): Promise<string> => {
    return new Promise((resolve, reject) => {
      if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        reject(new Error('Speech recognition not supported in this browser. Please use Chrome.'));
        return;
      }

      const SpeechRecognitionAPI =
        (window as typeof window & { SpeechRecognition?: typeof SpeechRecognition; webkitSpeechRecognition?: typeof SpeechRecognition })
          .SpeechRecognition ||
        (window as typeof window & { webkitSpeechRecognition?: typeof SpeechRecognition }).webkitSpeechRecognition;

      const recognition = new SpeechRecognitionAPI();
      recognition.lang = lang;
      recognition.continuous = true;
      recognition.interimResults = true;

      let finalTranscript = '';
      let silenceTimer: NodeJS.Timeout | null = null;
      const SILENCE_DURATION = 3000;

      const resetSilenceTimer = () => {
        if (silenceTimer) clearTimeout(silenceTimer);
        silenceTimer = setTimeout(() => {
          recognition.stop();
        }, SILENCE_DURATION);
      };

      recognitionRef.current = recognition;
      setIsListening(true);
      onAvatarState?.('listening');

      recognition.onresult = (event: SpeechRecognitionEvent) => {
        let currentTranscript = '';
        for (let i = 0; i < event.results.length; i++) {
          currentTranscript += event.results[i][0].transcript;
        }
        finalTranscript = currentTranscript;
        
        // Reset timer on every word recognized
        resetSilenceTimer();
      };

      recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
        if (silenceTimer) clearTimeout(silenceTimer);
        setIsListening(false);
        onAvatarState?.('idle');
        reject(new Error(`Speech recognition error: ${event.error}`));
      };

      recognition.onend = () => {
        if (silenceTimer) clearTimeout(silenceTimer);
        setIsListening(false);
        onAvatarState?.('idle');
        resolve(finalTranscript.trim());
      };

      recognition.start();
    });
  }, [lang, onAvatarState]);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
    setIsListening(false);
    onAvatarState?.('idle');
  }, [onAvatarState]);

  const speak = useCallback(
    (text: string, voiceLang = lang): Promise<void> => {
      return new Promise((resolve) => {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = voiceLang;
        utterance.rate = 0.9;
        utterance.pitch = 1.1;

        // Pick a female voice if available
        const voices = window.speechSynthesis.getVoices();
        const preferred = voices.find(
          (v) => v.lang.startsWith('en') && v.name.toLowerCase().includes('female')
        ) || voices.find((v) => v.lang.startsWith('en'));
        if (preferred) utterance.voice = preferred;

        utterance.onstart = () => {
          setIsSpeaking(true);
          onAvatarState?.('speaking');
        };
        utterance.onend = () => {
          setIsSpeaking(false);
          onAvatarState?.('idle');
          resolve();
        };
        utterance.onerror = () => {
          setIsSpeaking(false);
          onAvatarState?.('idle');
          resolve();
        };

        window.speechSynthesis.speak(utterance);
      });
    },
    [lang, onAvatarState]
  );

  const cancelSpeaking = useCallback(() => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    onAvatarState?.('idle');
  }, [onAvatarState]);

  return { isListening, isSpeaking, startListening, stopListening, speak, cancelSpeaking };
}
