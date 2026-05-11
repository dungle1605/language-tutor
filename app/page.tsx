'use client';

import React, { useState, useEffect } from 'react';
import styles from './page.module.scss';
import TutorPage from '@/components/TutorPage/TutorPage';
import { usePreferences } from '@/hooks/usePreferences';
import { 
  TutorSelectScreen, 
  ApiSetupScreen, 
  ApiChangeModal, 
  RoomEntryScreen 
} from '@/components/HomePage/SetupScreens';

type AppScreen = 'loading' | 'tutor-select' | 'api-setup' | 'tutor' | 'api-change' | 'room-entry';

export default function HomePage() {
  const [screen, setScreen] = useState<AppScreen>('loading');
  const { apiKey, setApiKey, clearApiKey, tutor, setTutor, clearTutor, isLoaded } = usePreferences();

  useEffect(() => {
    if (!isLoaded) return;
    if (screen === 'loading') {
      if (tutor) {
        setScreen('tutor');
      } else {
        setScreen('tutor-select');
      }
    }
  }, [isLoaded, tutor, screen]);

  const handleChangeTutor = () => {
    clearTutor();
    setScreen('tutor-select');
  };

  if (screen === 'loading' || !isLoaded) {
    return (
      <div className={styles.splash}>
        <div className={styles.splashSpinner} />
      </div>
    );
  }

  if (screen === 'tutor-select') {
    return <TutorSelectScreen setTutor={setTutor} setScreen={setScreen} />;
  }

  if (screen === 'api-setup' && tutor) {
    return (
      <ApiSetupScreen 
        tutor={tutor} 
        setApiKey={setApiKey} 
        clearApiKey={clearApiKey} 
        setScreen={setScreen} 
      />
    );
  }

  if (screen === 'api-change') {
    return (
      <ApiChangeModal 
        apiKey={apiKey} 
        setApiKey={setApiKey} 
        clearApiKey={clearApiKey} 
        setScreen={setScreen} 
      />
    );
  }

  if (screen === 'room-entry') {
    return <RoomEntryScreen apiKey={apiKey} setScreen={setScreen} />;
  }

  if (tutor) {
    return (
      <TutorPage
        apiKey={apiKey}
        tutor={tutor}
        onChangeKey={() => setScreen('api-change')}
        onChangeTutor={handleChangeTutor}
      />
    );
  }

  return null;
}
