'use client';

import React from 'react';
import styles from './ScorePanel.module.scss';
import { VocabStats } from '@/lib/vocabulary';

interface ScorePanelProps {
  pronunciationScore: number | null;
  vocabStats: VocabStats;
  turnCount: number;
}

function CircleGauge({ value, label, color }: { value: number; label: string; color: string }) {
  const r = 28;
  const circ = 2 * Math.PI * r;
  const offset = circ - (value / 100) * circ;

  return (
    <div className={styles.gauge}>
      <svg width="72" height="72" viewBox="0 0 72 72">
        {/* Track */}
        <circle cx="36" cy="36" r={r} stroke="rgba(255,255,255,0.08)" strokeWidth="6" fill="none" />
        {/* Progress */}
        <circle
          cx="36"
          cy="36"
          r={r}
          stroke={color}
          strokeWidth="6"
          fill="none"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 36 36)"
          style={{ transition: 'stroke-dashoffset 0.6s ease', filter: `drop-shadow(0 0 6px ${color})` }}
        />
        <text x="36" y="41" textAnchor="middle" fontSize="14" fontWeight="700" fill="white">
          {value}
        </text>
      </svg>
      <span className={styles.gaugeLabel}>{label}</span>
    </div>
  );
}

export default function ScorePanel({ pronunciationScore, vocabStats, turnCount }: ScorePanelProps) {
  const pronScore = pronunciationScore ?? 0;

  return (
    <div className={styles.panel}>
      <h3 className={styles.title}>📊 Your Progress</h3>

      {/* Score gauges */}
      <div className={styles.gauges}>
        <CircleGauge
          value={turnCount > 0 ? pronScore : 0}
          label="Pronunciation"
          color="#60a5fa"
        />
        <CircleGauge
          value={turnCount > 0 ? vocabStats.sessionScore : 100}
          label="Vocabulary"
          color="#a78bfa"
        />
      </div>

      {/* Stats */}
      <div className={styles.stats}>
        <div className={styles.stat}>
          <span className={styles.statVal}>{turnCount}</span>
          <span className={styles.statLbl}>Exchanges</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statVal}>{vocabStats.corrections.length}</span>
          <span className={styles.statLbl}>Corrections</span>
        </div>
      </div>

      {/* Recent corrections list */}
      {vocabStats.corrections.length > 0 && (
        <div className={styles.correctionList}>
          <p className={styles.correctionTitle}>Recent corrections</p>
          {vocabStats.corrections.slice(-4).map((c, i) => (
            <div key={i} className={styles.correctionItem}>
              <span className={styles.corrWrong}>{c.wrong}</span>
              <span className={styles.corrArrow}>→</span>
              <span className={styles.corrRight}>{c.correct}</span>
            </div>
          ))}
        </div>
      )}

      {/* Encouragement badge */}
      <div className={styles.badge}>
        {pronScore >= 85 && turnCount > 0 ? '🌟 Excellent pronunciation!' :
         pronScore >= 65 && turnCount > 0 ? '👏 Good effort, keep going!' :
         turnCount === 0 ? '🎙️ Start speaking to see scores' :
         '💪 Keep practicing — you\'re improving!'}
      </div>
    </div>
  );
}
