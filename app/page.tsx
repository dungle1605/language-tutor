'use client';

import React, { useState, useEffect } from 'react';
import styles from './page.module.scss';
import TutorPage from '@/components/TutorPage/TutorPage';

const API_KEY_STORAGE = 'luna_gemini_api_key';

export default function HomePage() {
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [inputKey, setInputKey] = useState('');
  const [showSetup, setShowSetup] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const stored = localStorage.getItem(API_KEY_STORAGE);
    if (stored) {
      setApiKey(stored);
    }
    setLoading(false);
  }, []);

  const handleSaveKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputKey.trim()) {
      setError('Please enter an API key or click "Continue without key".');
      return;
    }
    localStorage.setItem(API_KEY_STORAGE, inputKey.trim());
    setApiKey(inputKey.trim());
    setShowSetup(false);
  };

  const handleOffline = () => {
    localStorage.removeItem(API_KEY_STORAGE);
    setApiKey('');
    setShowSetup(false);
  };

  const handleChangeKey = () => {
    setInputKey(apiKey || '');
    setShowSetup(true);
  };

  if (loading) {
    return (
      <div className={styles.splash}>
        <div className={styles.splashSpinner} />
      </div>
    );
  }

  // First visit — show setup screen
  if (apiKey === null && !showSetup) {
    return (
      <div className={styles.welcome}>
        <div className={styles.welcomeCard}>
          <div className={styles.welcomeIcon}>🌙</div>
          <h1 className={styles.welcomeTitle}>Meet Luna</h1>
          <p className={styles.welcomeSubtitle}>
            Your AI-powered English tutor who listens, speaks, and helps you improve — one conversation at a time.
          </p>

          <div className={styles.features}>
            <div className={styles.feature}>
              <span>🎤</span>
              <span>Voice conversations</span>
            </div>
            <div className={styles.feature}>
              <span>📊</span>
              <span>Pronunciation scoring</span>
            </div>
            <div className={styles.feature}>
              <span>✏️</span>
              <span>Vocabulary corrections</span>
            </div>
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
                <button type="submit" className={styles.primaryBtn}>
                  ✨ Start with AI
                </button>
                <button type="button" className={styles.secondaryBtn} onClick={handleOffline}>
                  Continue without key
                </button>
              </div>
            </form>
            <p className={styles.keyNote}>
              Your key is stored locally and never sent anywhere except Google&apos;s API.
              Get a free key at{' '}
              <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className={styles.keyLink}>
                aistudio.google.com
              </a>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // API key change modal
  if (showSetup) {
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
              <button type="button" className={styles.cancelBtn} onClick={() => setShowSetup(false)}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return <TutorPage apiKey={apiKey!} onChangeKey={handleChangeKey} />;
}
