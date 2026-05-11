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
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const resolveRef = useRef<((value: string) => void) | null>(null);
  const rejectRef = useRef<((reason?: any) => void) | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const startListening = useCallback((): Promise<string> => {
    return new Promise(async (resolve, reject) => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;
        audioChunksRef.current = [];
        resolveRef.current = resolve;
        rejectRef.current = reject;

        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            audioChunksRef.current.push(event.data);
          }
        };

        mediaRecorder.onstop = async () => {
          setIsListening(false);
          onAvatarState?.('idle');
          
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          
          // Stop all microphone tracks to release the mic
          stream.getTracks().forEach(track => track.stop());

          if (audioChunksRef.current.length === 0) {
            resolve('');
            return;
          }

          try {
            const formData = new FormData();
            formData.append('audio_file', audioBlob, 'audio.webm');

            const res = await fetch('/api/transcribe', {
              method: 'POST',
              body: formData,
            });

            if (!res.ok) {
              throw new Error(`Transcription failed: ${res.status}`);
            }

            const data = await res.json();
            resolve(data.text ? data.text.trim() : '');
          } catch (err) {
            reject(err);
          }
        };

        mediaRecorder.start();
        setIsListening(true);
        onAvatarState?.('listening');

      } catch (err) {
        reject(new Error('Microphone access denied or not available.'));
      }
    });
  }, [onAvatarState]);

  const stopListening = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  }, []);

  const speak = useCallback(
    (text: string, voiceLang = lang): Promise<void> => {
      return new Promise((resolve) => {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = voiceLang;
        utterance.rate = 0.9;
        utterance.pitch = 1.1;

        const voices = window.speechSynthesis.getVoices();
        const preferred = voices.find(
          (v) => v.lang.startsWith('fr') && v.name.toLowerCase().includes('female')
        ) || voices.find((v) => v.lang.startsWith('fr'));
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
