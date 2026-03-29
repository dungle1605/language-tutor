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
  const disabled = isThinking || isSpeaking;

  return (
    <div className={styles.container}>
      <button
        className={`${styles.micBtn} ${isListening ? styles.active : ''} ${disabled ? styles.disabled : ''}`}
        onClick={onClick}
        disabled={disabled}
        aria-label={isListening ? 'Stop listening' : 'Start speaking'}
        title={disabled ? (isSpeaking ? 'Wait for Luna to finish speaking' : 'Processing...') : 'Click to speak'}
      >
        {isThinking ? (
          <span className={styles.thinkingSpinner} />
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
          ? 'Luna is speaking...'
          : isThinking
          ? 'Thinking...'
          : 'Click to speak'}
      </p>
    </div>
  );
}
