import { useEffect } from 'react';
import { ref, onValue, off } from 'firebase/database';
import { db } from './firebase';
import { useGameStore } from './useGameStore';

export function useFirebaseRoom(roomCode: string | null) {
  const setRoom = useGameStore((s) => s.setRoom);

  useEffect(() => {
    if (!roomCode) {
      setRoom(null);
      return;
    }

    const roomRef = ref(db, `rooms/${roomCode}`);

    const handleValueChange = (snap: any) => {
      if (snap.exists()) {
        setRoom(snap.val());
      } else {
        setRoom(null);
      }
    };

    onValue(roomRef, handleValueChange);

    return () => {
      off(roomRef, 'value', handleValueChange);
    };
  }, [roomCode, setRoom]);
}
