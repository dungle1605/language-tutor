'use client';

import React, { useEffect, useRef } from 'react';
import styles from './ChatPanel.module.scss';
import { ConversationTurn } from '@/hooks/useConversation';

interface ChatPanelProps {
  turns: ConversationTurn[];
  isThinking: boolean;
  currentRepeatPhrase: string | null;
}

function PronunciationBadge({ score }: { score: number }) {
  const level = score >= 80 ? 'great' : score >= 60 ? 'good' : 'low';
  const label = score >= 80 ? '🎯 Great!' : score >= 60 ? '👍 Good' : '⚠️ Try again';
  return (
    <span className={`${styles.pronBadge} ${styles[level]}`}>
      {label} {score}%
    </span>
  );
}

export default function ChatPanel({ turns, isThinking, currentRepeatPhrase }: ChatPanelProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [turns, isThinking]);

  return (
    <div className={styles.panel}>
      {/* Repeat phrase banner */}
      {currentRepeatPhrase && (
        <div className={styles.repeatBanner}>
          <span className={styles.repeatIcon}>🔁</span>
          <span>Repeat: <em>&quot;{currentRepeatPhrase}&quot;</em></span>
        </div>
      )}

      <div className={styles.messages}>
        {turns.length === 0 && (
          <div className={styles.emptyState}>
            <p>Press the mic button to start your conversation with Luna!</p>
          </div>
        )}

        {turns.map((turn) => (
          <div
            key={turn.id}
            className={`${styles.bubble} ${turn.role === 'user' ? styles.user : styles.assistant}`}
          >
            {turn.role === 'assistant' && (
              <div className={styles.avatarDot}>L</div>
            )}

            <div className={styles.content}>
              <p className={styles.text}>{turn.text}</p>

              {/* Pronunciation result */}
              {turn.pronunciationResult && (
                <div className={styles.feedback}>
                  <PronunciationBadge score={turn.pronunciationResult.score} />
                  <div className={styles.wordResults}>
                    {turn.pronunciationResult.wordResults.map((w, i) => (
                      <span key={i} className={w.correct ? styles.wordOk : styles.wordErr}>
                        {w.word}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Vocabulary corrections */}
              {turn.corrections && turn.corrections.length > 0 && (
                <div className={styles.corrections}>
                  {turn.corrections.map((c, i) => (
                    <div key={i} className={styles.correction}>
                      <span className={styles.wrong}>{c.wrong}</span>
                      <span className={styles.arrow}>→</span>
                      <span className={styles.correctWord}>{c.correct}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Repeat phrase prompt */}
              {turn.repeatPhrase && (
                <div className={styles.repeatPrompt}>
                  🎙️ Say: <em>&quot;{turn.repeatPhrase}&quot;</em>
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Thinking indicator */}
        {isThinking && (
          <div className={`${styles.bubble} ${styles.assistant}`}>
            <div className={styles.avatarDot}>L</div>
            <div className={styles.thinking}>
              <span /><span /><span />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>
    </div>
  );
}
