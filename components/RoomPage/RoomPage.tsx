'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from './RoomPage.module.scss';
import { useRoom, RoomParticipant } from '@/hooks/useRoom';
import { useSpeech } from '@/hooks/useSpeech';

interface RoomPageProps {
  code: string;
  participantId: string;
  participantName: string;
}

function ScoreBadge({ score }: { score: number | null }) {
  if (score === null) return null;
  const color = score >= 80 ? '#4ade80' : score >= 55 ? '#facc15' : '#f87171';
  return (
    <span className={styles.scoreBadge} style={{ color, borderColor: color }}>
      {score}%
    </span>
  );
}

function ParticipantCard({
  participant,
  isMe,
  onSpeak,
}: {
  participant: RoomParticipant;
  isMe: boolean;
  onSpeak: () => void;
}) {
  return (
    <div className={`${styles.participantCard} ${isMe ? styles.participantCardMe : ''}`}>
      <div className={styles.participantHeader}>
        <div className={styles.participantAvatar}>
          {participant.name.charAt(0).toUpperCase()}
        </div>
        <div className={styles.participantInfo}>
          <span className={styles.participantName}>
            {participant.name}
            {isMe && <span className={styles.youBadge}>you</span>}
          </span>
          {participant.lastScore != null && (
            <ScoreBadge score={participant.lastScore} />
          )}
        </div>
      </div>

      {participant.lastTranscript && (
        <p className={styles.participantTranscript}>
          &ldquo;{participant.lastTranscript}&rdquo;
        </p>
      )}

      {isMe && (
        <button className={styles.speakBtn} onClick={onSpeak}>
          🎤 Speak
        </button>
      )}
    </div>
  );
}

export default function RoomPage({ code, participantId, participantName }: RoomPageProps) {
  const router = useRouter();
  const { room, connected, error, sendTranscript } = useRoom({
    code,
    participantId,
    participantName,
  });
  const speech = useSpeech({ lang: room?.language === 'fr' ? 'fr-FR' : 'en-US' });
  const [isListening, setIsListening] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [room?.messages.length]);

  // Speak AI messages aloud
  const lastAiMsgId = useRef<string | null>(null);
  useEffect(() => {
    if (!room) return;
    const lastAi = [...room.messages].reverse().find((m) => m.type === 'ai');
    if (lastAi && lastAi.id !== lastAiMsgId.current) {
      lastAiMsgId.current = lastAi.id;
      speech.speak(lastAi.text, room.language === 'fr' ? 'fr-FR' : 'en-US');
    }
  }, [room, speech]);

  const handleSpeak = useCallback(async () => {
    if (isListening) return;
    setIsListening(true);
    setStatusMsg('Listening...');
    try {
      const transcript = await speech.startListening();
      if (!transcript.trim()) {
        setStatusMsg('');
        return;
      }
      setStatusMsg('Sending...');
      const score = await sendTranscript(transcript);
      setStatusMsg(score != null ? `Score: ${score}/100` : '');
      setTimeout(() => setStatusMsg(''), 3000);
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Error');
      setTimeout(() => setStatusMsg(''), 4000);
    } finally {
      setIsListening(false);
    }
  }, [isListening, speech, sendTranscript]);

  const handleLeave = () => {
    router.push('/');
  };

  if (error) {
    return (
      <div className={styles.center}>
        <div className={styles.errorCard}>
          <p>⚠️ {error}</p>
          <button className={styles.leaveBtn} onClick={handleLeave}>
            Go Home
          </button>
        </div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className={styles.center}>
        <div className={styles.spinner} />
        <p className={styles.connectingText}>Connecting to room {code}...</p>
      </div>
    );
  }

  const langLabel = room.language === 'fr' ? '🥐 French' : '🌙 English';

  return (
    <div className={styles.page}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <span className={styles.roomCode}>Room {room.code}</span>
          <span className={styles.langBadge}>{langLabel}</span>
          <span className={`${styles.connDot} ${connected ? styles.connDotOn : ''}`} />
          <span className={styles.connLabel}>{connected ? 'Live' : 'Reconnecting...'}</span>
        </div>
        <div className={styles.headerRight}>
          <span className={styles.participantCount}>
            👥 {room.participants.length}
          </span>
          <button className={styles.leaveBtn} onClick={handleLeave}>
            Leave
          </button>
        </div>
      </header>

      <div className={styles.body}>
        {/* Current phrase banner */}
        {room.currentPhrase && (
          <div className={styles.phraseBanner}>
            <span className={styles.phraseLabel}>🎯 Repeat:</span>
            <span className={styles.phraseText}>&ldquo;{room.currentPhrase}&rdquo;</span>
          </div>
        )}

        <div className={styles.columns}>
          {/* Participants */}
          <section className={styles.participantsPanel}>
            <h3 className={styles.panelTitle}>Participants</h3>
            <div className={styles.participantsList}>
              {room.participants.map((p) => (
                <ParticipantCard
                  key={p.id}
                  participant={p}
                  isMe={p.id === participantId}
                  onSpeak={handleSpeak}
                />
              ))}
            </div>
            {statusMsg && <p className={styles.statusMsg}>{statusMsg}</p>}
            {isListening && <div className={styles.listeningPulse}>🎤 Listening...</div>}
          </section>

          {/* Chat / AI Feed */}
          <section className={styles.chatPanel}>
            <h3 className={styles.panelTitle}>Session Feed</h3>
            <div className={styles.messageList}>
              {room.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`${styles.message} ${styles[`message_${msg.type}`]}`}
                >
                  {msg.type === 'ai' && (
                    <span className={styles.messageAuthor}>🤖 Coach</span>
                  )}
                  {msg.type === 'participant' && (
                    <span className={styles.messageAuthor}>
                      {msg.participantName}
                      {msg.participantId === participantId && (
                        <span className={styles.youBadge}>you</span>
                      )}
                      {msg.score != null && <ScoreBadge score={msg.score} />}
                    </span>
                  )}
                  <p className={styles.messageText}>{msg.text}</p>
                  <span className={styles.messageTime}>
                    {new Date(msg.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
