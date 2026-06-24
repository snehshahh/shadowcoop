import { auth } from '../lib/firebase';
import { useGameStore } from '../lib/useGameStore';

export function usePlayer() {
  const room = useGameStore((s) => s.room);
  const myUid = auth.currentUser?.uid;

  if (!room || !myUid) {
    return null;
  }

  if (room.players?.player1?.uid === myUid) {
    return { slot: 'player1' as const, name: 'Remy', role: 'analyst' as const };
  }
  if (room.players?.player2?.uid === myUid) {
    return { slot: 'player2' as const, name: 'Luna', role: 'agent' as const };
  }
  return null;
}
