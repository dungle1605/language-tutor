import { useState, useEffect, useCallback } from 'react';
import type { TutorType } from '@/lib/ai/types';

const API_KEY_STORAGE = 'luna_gemini_api_key';
const TUTOR_STORAGE = 'luna_tutor_type';

export function usePreferences() {
  const [apiKey, setApiKeyState] = useState<string>('');
  const [tutor, setTutorState] = useState<TutorType | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const storedKey = localStorage.getItem(API_KEY_STORAGE) ?? '';
    const storedTutor = (localStorage.getItem(TUTOR_STORAGE) as TutorType) ?? null;
    
    setApiKeyState(storedKey);
    setTutorState(storedTutor);
    setIsLoaded(true);
  }, []);

  const setApiKey = useCallback((key: string) => {
    localStorage.setItem(API_KEY_STORAGE, key.trim());
    setApiKeyState(key.trim());
  }, []);

  const clearApiKey = useCallback(() => {
    localStorage.setItem(API_KEY_STORAGE, '');
    setApiKeyState('');
  }, []);

  const setTutor = useCallback((t: TutorType) => {
    localStorage.setItem(TUTOR_STORAGE, t);
    setTutorState(t);
  }, []);

  const clearTutor = useCallback(() => {
    localStorage.removeItem(TUTOR_STORAGE);
    setTutorState(null);
  }, []);

  return {
    apiKey,
    setApiKey,
    clearApiKey,
    tutor,
    setTutor,
    clearTutor,
    isLoaded,
  };
}
