'use client';

import React from 'react';
import styles from './Avatar.module.scss';
import { AvatarState } from '@/hooks/useSpeech';

interface AvatarProps {
  state: AvatarState;
}

export default function Avatar({ state }: AvatarProps) {
  return (
    <div className={`${styles.avatarWrapper} ${styles[state]}`}>
      {/* Outer glow ring */}
      <div className={styles.glowRing} />

      {/* Avatar SVG */}
      <svg
        className={styles.avatarSvg}
        viewBox="0 0 200 220"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Gradient defs */}
        <defs>
          <radialGradient id="faceGrad" cx="50%" cy="45%" r="60%">
            <stop offset="0%" stopColor="#f9d4ff" />
            <stop offset="100%" stopColor="#c084fc" />
          </radialGradient>
          <radialGradient id="hairGrad" cx="50%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#7c3aed" />
            <stop offset="100%" stopColor="#2e1065" />
          </radialGradient>
          <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="4" stdDeviation="6" floodColor="#7c3aed" floodOpacity="0.4" />
          </filter>
        </defs>

        {/* Hair / top */}
        <ellipse cx="100" cy="68" rx="58" ry="65" fill="url(#hairGrad)" />

        {/* Face */}
        <ellipse cx="100" cy="110" rx="52" ry="56" fill="url(#faceGrad)" filter="url(#softShadow)" />

        {/* Eyes */}
        <g className={styles.eyes}>
          <ellipse cx="82" cy="100" rx="7" ry={state === 'listening' ? '9' : '7'} fill="#2e1065" />
          <ellipse cx="118" cy="100" rx="7" ry={state === 'listening' ? '9' : '7'} fill="#2e1065" />
          {/* Eye shine */}
          <circle cx="85" cy="97" r="2.5" fill="white" />
          <circle cx="121" cy="97" r="2.5" fill="white" />
        </g>

        {/* Eyebrows */}
        <path d="M73 88 Q82 83 91 88" stroke="#2e1065" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M109 88 Q118 83 127 88" stroke="#2e1065" strokeWidth="2.5" fill="none" strokeLinecap="round" />

        {/* Mouth — animates for speaking/idle */}
        <g className={styles.mouth}>
          {state === 'speaking' ? (
            // Animated open mouth
            <ellipse cx="100" cy="128" rx="14" ry="10" fill="#2e1065" />
          ) : state === 'listening' ? (
            // Attentive small O
            <ellipse cx="100" cy="128" rx="7" ry="6" fill="#2e1065" />
          ) : (
            // Warm smile
            <path d="M85 124 Q100 138 115 124" stroke="#2e1065" strokeWidth="2.5" fill="none" strokeLinecap="round" />
          )}
        </g>

        {/* Cheeks */}
        <ellipse cx="72" cy="118" rx="12" ry="8" fill="#f0abfc" opacity="0.5" />
        <ellipse cx="128" cy="118" rx="12" ry="8" fill="#f0abfc" opacity="0.5" />

        {/* Neck */}
        <rect x="88" y="158" width="24" height="20" rx="6" fill="#e9d5ff" />

        {/* Shoulders */}
        <path
          d="M30 220 Q40 170 88 165 Q100 162 112 165 Q160 170 170 220Z"
          fill="#7c3aed"
        />

        {/* Collar detail */}
        <path d="M88 165 Q100 175 112 165" stroke="#a855f7" strokeWidth="2" fill="none" />
      </svg>

      {/* Listening pulse rings */}
      {state === 'listening' && (
        <div className={styles.listenRings}>
          <div className={styles.ring} />
          <div className={styles.ring} />
          <div className={styles.ring} />
        </div>
      )}

      {/* Speaking equalizer bars */}
      {state === 'speaking' && (
        <div className={styles.equalizer}>
          {[...Array(5)].map((_, i) => (
            <div key={i} className={styles.bar} style={{ animationDelay: `${i * 0.1}s` }} />
          ))}
        </div>
      )}

      {/* State label */}
      <div className={styles.stateLabel}>
        {state === 'idle' && '✨ Ready'}
        {state === 'listening' && '🎤 Listening...'}
        {state === 'speaking' && '💬 Speaking...'}
      </div>
    </div>
  );
}
