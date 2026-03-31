'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import styles from './page.module.scss';
import TutorPage from '@/components/TutorPage/TutorPage';
import type { TutorType } from '@/lib/gemini';

const API_KEY_STORAGE = 'luna_gemini_api_key';
const TUTOR_STORAGE = 'luna_tutor_type';

type AppScreen = 'loading' | 'tutor-select' | 'api-setup' | 'tutor' | 'api-change' | 'room-entry';

export default function HomePage() {
  const router = useRouter();
  const [screen, setScreen] = useState<AppScreen>('loading');
  const [apiKey, setApiKey] = useState<string>('');
  const [tutor, setTutor] = useState<TutorType>('en');
  const [inputKey, setInputKey] = useState('');
  const [error, setError] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [roomName, setRoomName] = useState('');
  const [roomLang, setRoomLang] = useState<TutorType>('en');
  const [roomError, setRoomError] = useState('');
  const [roomMode, setRoomMode] = useState<'create' | 'join'>('create');
  const [roomLoading, setRoomLoading] = useState(false);

  useEffect(() => {
    const storedKey = localStorage.getItem(API_KEY_STORAGE) ?? '';
    const storedTutor = (localStorage.getItem(TUTOR_STORAGE) as TutorType) ?? null;
    setApiKey(storedKey);
    if (storedTutor) {
      setTutor(storedTutor);
      setScreen('tutor');
    } else {
      setScreen('tutor-select');
    }
  }, []);

  const handleSelectTutor = (t: TutorType) => {
    setTutor(t);
    localStorage.setItem(TUTOR_STORAGE, t);
    if (!apiKey) {
      setScreen('api-setup');
    } else {
      setScreen('tutor');
    }
  };

  const handleSaveKey = (e: React.FormEvent) => {
    e.preventDefault();
    localStorage.setItem(API_KEY_STORAGE, inputKey.trim());
    setApiKey(inputKey.trim());
    setScreen('tutor');
  };

  const handleOffline = () => {
    localStorage.setItem(API_KEY_STORAGE, '');
    setApiKey('');
    setScreen('tutor');
  };

  const handleChangeKey = () => {
    setInputKey(apiKey);
    setScreen('api-change');
  };

  const handleChangeTutor = () => {
    localStorage.removeItem(TUTOR_STORAGE);
    setScreen('tutor-select');
  };

  const handleCreateRoom = async () => {
    if (!roomName.trim()) { setRoomError('Please enter your name.'); return; }
    setRoomLoading(true);
    setRoomError('');
    try {
      const res = await fetch('/api/room', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ language: roomLang, apiKey }),
      });
      if (!res.ok) throw new Error('Failed to create room');
      const { code, participantId } = await res.json();
      localStorage.setItem(`room_${code}_pid`, participantId);
      localStorage.setItem(`room_${code}_name`, roomName.trim());
      router.push(`/room/${code}?name=${encodeURIComponent(roomName.trim())}&pid=${participantId}`);
    } catch {
      setRoomError('Could not create room. Please try again.');
    } finally {
      setRoomLoading(false);
    }
  };

  const handleJoinRoom = async () => {
    if (!roomName.trim()) { setRoomError('Please enter your name.'); return; }
    if (!roomCode.trim()) { setRoomError('Please enter the room code.'); return; }
    setRoomLoading(true);
    setRoomError('');
    const code = roomCode.trim().toUpperCase();
    try {
      const pid = crypto.randomUUID();
      const res = await fetch(`/api/room/${code}/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ participantId: pid, name: roomName.trim() }),
      });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || 'Room not found');
      }
      localStorage.setItem(`room_${code}_pid`, pid);
      localStorage.setItem(`room_${code}_name`, roomName.trim());
      router.push(`/room/${code}?name=${encodeURIComponent(roomName.trim())}&pid=${pid}`);
    } catch (err) {
      setRoomError(err instanceof Error ? err.message : 'Could not join room.');
    } finally {
      setRoomLoading(false);
    }
  };

  if (screen === 'loading') {
    return (
      <div className={styles.splash}>
        <div className={styles.splashSpinner} />
      </div>
    );
  }

  if (screen === 'tutor-select') {
    return (
      <div className={styles.welcome}>
        <div className={styles.welcomeCard}>
          <h1 className={styles.welcomeTitle}>Choose Your Tutor</h1>
          <p className={styles.welcomeSubtitle}>
            Select a language to practice. Your AI tutor will listen and respond in that language.
          </p>

          <div className={styles.tutorGrid}>
            <button className={styles.tutorCard} onClick={() => handleSelectTutor('en')}>
              <span className={styles.tutorIcon}>🌙</span>
              <span className={styles.tutorName}>Luna</span>
              <span className={styles.tutorLang}>English Tutor</span>
              <span className={styles.tutorDesc}>Practice English with a patient, friendly coach</span>
            </button>
            <button className={`${styles.tutorCard} ${styles.tutorCardFr}`} onClick={() => handleSelectTutor('fr')}>
              <span className={styles.tutorIcon}>🥐</span>
              <span className={styles.tutorName}>Amélie</span>
              <span className={styles.tutorLang}>French Tutor</span>
              <span className={styles.tutorDesc}>Apprends le français avec une amie parisienne</span>
            </button>
          </div>

          <div className={styles.divider}><span>or</span></div>

          <button className={styles.roomBtn} onClick={() => setScreen('room-entry')}>
            👥 Join a Practice Room
          </button>
        </div>
      </div>
    );
  }

  if (screen === 'api-setup') {
    return (
      <div className={styles.welcome}>
        <div className={styles.welcomeCard}>
          <div className={styles.welcomeIcon}>{tutor === 'fr' ? '🥐' : '🌙'}</div>
          <h1 className={styles.welcomeTitle}>
            {tutor === 'fr' ? 'Meet Amélie' : 'Meet Luna'}
          </h1>
          <p className={styles.welcomeSubtitle}>
            {tutor === 'fr'
              ? 'Your AI-powered French tutor who listens, speaks, and helps you improve — une conversation à la fois.'
              : 'Your AI-powered English tutor who listens, speaks, and helps you improve — one conversation at a time.'}
          </p>

          <div className={styles.features}>
            <div className={styles.feature}><span>🎤</span><span>Voice conversations</span></div>
            <div className={styles.feature}><span>📊</span><span>Pronunciation scoring</span></div>
            <div className={styles.feature}><span>✏️</span><span>Grammar corrections</span></div>
          </div>

          <div className={styles.keySetup}>
            <form onSubmit={handleSaveKey} className={styles.keyForm}>
              <label className={styles.keyLabel}>
                Gemini API Key <span className={styles.optional}>(for AI conversations)</span>
              </label>
              <input
                type="password"
                className={styles.keyInput}
                placeholder="Paste your Gemini API key here..."
                value={inputKey}
                onChange={(e) => { setInputKey(e.target.value); setError(''); }}
                autoComplete="off"
              />
              {error && <p className={styles.keyError}>{error}</p>}
              <div className={styles.keyActions}>
                <button type="submit" className={styles.primaryBtn}>✨ Start with AI</button>
                <button type="button" className={styles.secondaryBtn} onClick={handleOffline}>
                  Continue without key
                </button>
              </div>
            </form>
            <p className={styles.keyNote}>
              Your key is stored locally. Get a free key at{' '}
              <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className={styles.keyLink}>
                aistudio.google.com
              </a>
            </p>
            <button className={styles.backLink} onClick={() => setScreen('tutor-select')}>
              ← Back to tutor selection
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (screen === 'api-change') {
    return (
      <div className={styles.modal}>
        <div className={styles.modalCard}>
          <h2 className={styles.modalTitle}>🔑 Update API Key</h2>
          <form onSubmit={handleSaveKey} className={styles.keyForm}>
            <input
              type="password"
              className={styles.keyInput}
              placeholder="Paste your Gemini API key..."
              value={inputKey}
              onChange={(e) => { setInputKey(e.target.value); setError(''); }}
              autoFocus
            />
            {error && <p className={styles.keyError}>{error}</p>}
            <div className={styles.keyActions}>
              <button type="submit" className={styles.primaryBtn}>Save</button>
              <button type="button" className={styles.secondaryBtn} onClick={handleOffline}>
                Use offline mode
              </button>
              <button type="button" className={styles.cancelBtn} onClick={() => setScreen('tutor')}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  if (screen === 'room-entry') {
    return (
      <div className={styles.welcome}>
        <div className={styles.welcomeCard}>
          <h1 className={styles.welcomeTitle}>👥 Practice Room</h1>
          <p className={styles.welcomeSubtitle}>
            Join or create a room to practice pronunciation together with others, guided by an AI coach.
          </p>

          <div className={styles.tabRow}>
            <button
              className={`${styles.tab} ${roomMode === 'create' ? styles.tabActive : ''}`}
              onClick={() => setRoomMode('create')}
            >
              Create Room
            </button>
            <button
              className={`${styles.tab} ${roomMode === 'join' ? styles.tabActive : ''}`}
              onClick={() => setRoomMode('join')}
            >
              Join Room
            </button>
          </div>

          <div className={styles.keyForm}>
            <label className={styles.keyLabel}>Your Name</label>
            <input
              type="text"
              className={styles.keyInput}
              placeholder="Enter your name..."
              value={roomName}
              onChange={(e) => { setRoomName(e.target.value); setRoomError(''); }}
              maxLength={30}
            />

            {roomMode === 'create' && (
              <>
                <label className={styles.keyLabel}>Practice Language</label>
                <div className={styles.langToggle}>
                  <button
                    type="button"
                    className={`${styles.langBtn} ${roomLang === 'en' ? styles.langBtnActive : ''}`}
                    onClick={() => setRoomLang('en')}
                  >
                    🌙 English
                  </button>
                  <button
                    type="button"
                    className={`${styles.langBtn} ${roomLang === 'fr' ? styles.langBtnActive : ''}`}
                    onClick={() => setRoomLang('fr')}
                  >
                    🥐 French
                  </button>
                </div>
              </>
            )}

            {roomMode === 'join' && (
              <>
                <label className={styles.keyLabel}>Room Code</label>
                <input
                  type="text"
                  className={`${styles.keyInput} ${styles.codeInput}`}
                  placeholder="Enter 4-letter code..."
                  value={roomCode}
                  onChange={(e) => { setRoomCode(e.target.value.toUpperCase()); setRoomError(''); }}
                  maxLength={4}
                />
              </>
            )}

            {roomError && <p className={styles.keyError}>{roomError}</p>}

            <div className={styles.keyActions}>
              <button
                type="button"
                className={styles.primaryBtn}
                onClick={roomMode === 'create' ? handleCreateRoom : handleJoinRoom}
                disabled={roomLoading}
              >
                {roomLoading ? '...' : roomMode === 'create' ? '🚀 Create Room' : '🚪 Join Room'}
              </button>
            </div>
          </div>

          <button className={styles.backLink} onClick={() => setScreen('tutor-select')}>
            ← Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <TutorPage
      apiKey={apiKey}
      tutor={tutor}
      onChangeKey={handleChangeKey}
      onChangeTutor={handleChangeTutor}
    />
  );
}
