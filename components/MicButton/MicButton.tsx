'use client';

import React from 'react';
import styles from './MicButton.module.scss';

interface MicButtonProps {
  isListening: boolean;
  isThinking: boolean;
  isSpeaking: boolean;
  onClick: () => void;
}

export default function MicButton({ isListening, isThinking, isSpeaking, onClick }: MicButtonProps) {
  // Allow clicking when speaking to interrupt!
  const disabled = isThinking;

  return (
    <div className={styles.container}>
      <button
        className={`${styles.micBtn} ${isListening ? styles.active : ''} ${disabled ? styles.disabled : ''} ${isSpeaking ? styles.speaking : ''}`}
        onClick={onClick}
        disabled={disabled}
        aria-label={isListening ? 'Stop listening' : isSpeaking ? 'Interrupt tutor' : 'Start speaking'}
        title={disabled ? 'Processing...' : isSpeaking ? 'Click to interrupt and speak' : 'Click to speak'}
      >
        {isThinking ? (
          <span className={styles.thinkingSpinner} />
        ) : isSpeaking ? (
          // Use a stop icon when speaking to indicate interruption
          <svg viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg" className={styles.icon}>
            <rect x="6" y="6" width="12" height="12" rx="2" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={styles.icon}>
            <rect x="9" y="2" width="6" height="12" rx="3" fill="currentColor" />
            <path
              d="M5 10a7 7 0 0014 0"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />
            <line x1="12" y1="17" x2="12" y2="22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            <line x1="8" y1="22" x2="16" y2="22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        )}
        {isListening && (
          <>
            <div className={styles.pulse} />
            <div className={styles.pulse} style={{ animationDelay: '0.3s' }} />
          </>
        )}
      </button>
      <p className={styles.hint}>
        {isListening
          ? 'Listening — click again to stop'
          : isSpeaking
          ? 'Tutor is speaking... Click to interrupt'
          : isThinking
          ? 'Thinking...'
          : 'Click to speak'}
      </p>
    </div>
  );
}
