'use client';

import { useParams, useSearchParams } from 'next/navigation';
import React, { Suspense } from 'react';
import RoomPage from '@/components/RoomPage/RoomPage';

function RoomContent() {
  const params = useParams();
  const searchParams = useSearchParams();

  const code = (params?.code as string ?? '').toUpperCase();
  const name = searchParams?.get('name') ?? '';
  const pid = searchParams?.get('pid') ?? '';

  if (!code || !name || !pid) {
    return (
      <div style={{ color: 'white', padding: 32 }}>
        Invalid room link. Please go back and join again.
      </div>
    );
  }

  return <RoomPage code={code} participantId={pid} participantName={name} />;
}

export default function RoomRoutePage() {
  return (
    <Suspense fallback={
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.9rem' }}>Loading room...</div>
      </div>
    }>
      <RoomContent />
    </Suspense>
  );
}
