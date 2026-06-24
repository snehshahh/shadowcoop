import React, { useEffect } from 'react';
import { Slot, useLocalSearchParams } from 'expo-router';
import { useFirebaseRoom } from '../../../lib/useFirebaseRoom';
import { useGameStore } from '../../../lib/useGameStore';

export default function RoomLayout() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const setRoomCode = useGameStore((s) => s.setRoomCode);

  useEffect(() => {
    if (code) {
      setRoomCode(code);
    }
    return () => {
      setRoomCode(null);
    };
  }, [code, setRoomCode]);

  // Synchronise Firebase room values to Zustand
  useFirebaseRoom(code || null);

  return <Slot />;
}
