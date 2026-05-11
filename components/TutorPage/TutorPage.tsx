'use client';

import React, { useState, useCallback, useRef } from 'react';
import styles from './TutorPage.module.scss';
import Avatar from '@/components/Avatar/Avatar';
import MicButton from '@/components/MicButton/MicButton';
import ChatPanel from '@/components/ChatPanel/ChatPanel';
import ScorePanel from '@/components/ScorePanel/ScorePanel';
import { useSpeech, AvatarState } from '@/hooks/useSpeech';
import { useConversation } from '@/hooks/useConversation';
import type { TutorType } from '@/lib/gemini';

interface TutorPageProps {
  apiKey: string;
  tutor: TutorType;
  onChangeKey: () => void;
  onChangeTutor: () => void;
}

const TUTOR_CONFIG: Record<TutorType, { name: string; icon: string; lang: string; badge: string }> = {
  en: { name: 'Luna', icon: '🌙', lang: 'en-US', badge: 'English Tutor' },
  fr: { name: 'Amélie', icon: '🥐', lang: 'fr-FR', badge: 'French Tutor' },
};

export default function TutorPage({ apiKey, tutor, onChangeKey, onChangeTutor }: TutorPageProps) {
  const [avatarState, setAvatarState] = useState<AvatarState>('idle');
  const [lastPronScore, setLastPronScore] = useState<number | null>(null);
  const [started, setStarted] = useState(false);
  const speechRef = useRef<ReturnType<typeof useSpeech> | null>(null);
  const config = TUTOR_CONFIG[tutor];

  const handleAvatarState = useCallback((state: AvatarState) => {
    setAvatarState(state);
  }, []);

  const speech = useSpeech({ lang: config.lang, onAvatarState: handleAvatarState });
  speechRef.current = speech;

  const handleSpeak = useCallback(async (text: string) => {
    await speechRef.current?.speak(text, config.lang);
  }, [config.lang]);

  const conv = useConversation({ apiKey, tutor, onSpeak: handleSpeak });

  const handleStart = async () => {
    setStarted(true);
    await conv.startConversation();
  };

  const handleMicClick = async () => {
    // 1. If currently speaking, interrupt it
    if (speech.isSpeaking) {
      speech.cancelSpeaking();
      // Optionally start listening right away after interrupting
    }

    // 2. If already listening, stop
    if (speech.isListening) {
      speech.stopListening();
      return;
    }

    // 3. Start listening
    try {
      const transcript = await speech.startListening();
      if (transcript.trim()) {
        await conv.sendUserMessage(transcript);
        // Update pronunciation score from last user turn
        const turns = conv.turns;
        const lastUserTurn = [...turns].reverse().find(t => t.role === 'user');
        if (lastUserTurn?.pronunciationResult) {
          setLastPronScore(lastUserTurn.pronunciationResult.score);
        }
      }
    } catch (err) {
      console.error('Mic error:', err);
    }
  };

  const handleReset = () => {
    speech.cancelSpeaking();
    conv.resetConversation();
    setLastPronScore(null);
    setStarted(false);
    setAvatarState('idle');
  };

  const userTurnCount = conv.turns.filter(t => t.role === 'user').length;

  return (
    <div className={styles.page}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.logo}>
          <span className={styles.logoIcon}>{config.icon}</span>
          <span>{config.name}</span>
          <span className={styles.logoBadge}>{config.badge}</span>
        </div>
        <div className={styles.headerActions}>
          {started && (
            <button className={styles.resetBtn} onClick={handleReset} title="Reset conversation">
              ↺ Reset
            </button>
          )}
          <button className={styles.keyBtn} onClick={onChangeTutor} title="Switch tutor">
            🌐 Switch Tutor
          </button>
          <button className={styles.keyBtn} onClick={onChangeKey} title="Change API key">
            🔑 API Key
          </button>
        </div>
      </header>

      {/* Main layout */}
      <main className={styles.main}>
        {/* Left: Avatar + Mic */}
        <section className={styles.avatarSection}>
          <Avatar state={avatarState} />

          <div className={styles.micArea}>
            {!started ? (
              <button className={styles.startBtn} onClick={handleStart}>
                ✨ Start Conversation
              </button>
            ) : (
              <MicButton
                isListening={speech.isListening}
                isThinking={conv.isThinking}
                isSpeaking={speech.isSpeaking}
                onClick={handleMicClick}
              />
            )}
          </div>

          {/* Repeat phrase banner under mic */}
          {conv.currentRepeatPhrase && (
            <div className={styles.repeatBanner}>
              <span>🎙️ Repeat: <em>&quot;{conv.currentRepeatPhrase}&quot;</em></span>
            </div>
          )}

          {/* Error */}
          {conv.error && (
            <div className={styles.errorBox}>
              ⚠️ {conv.error}
            </div>
          )}
        </section>

        {/* Middle: Chat */}
        <section className={styles.chatSection}>
          <ChatPanel
            turns={conv.turns}
            isThinking={conv.isThinking}
            currentRepeatPhrase={conv.currentRepeatPhrase}
          />
        </section>

        {/* Right: Scores */}
        <aside className={styles.scoreSection}>
          <ScorePanel
            pronunciationScore={lastPronScore}
            vocabStats={conv.vocabStats}
            turnCount={userTurnCount}
          />
        </aside>
      </main>
    </div>
  );
}
