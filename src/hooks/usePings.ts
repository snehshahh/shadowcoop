import { useEffect } from 'react';
import { ref, push, serverTimestamp, onValue, update } from 'firebase/database';
import { db } from '../lib/firebase';

export const PING_TYPES = {
  come_here: '📍 Come to my location',
  found_something: '🔍 I found something!',
  watch_suspect: '⚠️ Watch the suspect',
  need_eyes: '💬 Need your eyes on this',
  ready_accuse: '✅ Ready to accuse',
  not_ready: '❌ Not yet — still looking',
} as const;

export type PingType = keyof typeof PING_TYPES;

export async function sendPing(roomCode: string, fromSlot: string, type: PingType) {
  const pingsRef = ref(db, `rooms/${roomCode}/pings`);
  await push(pingsRef, {
    from: fromSlot,
    type,
    sentAt: serverTimestamp(),
    read: false,
  });
}

export function usePingListener(
  roomCode: string | null,
  mySlot: 'player1' | 'player2' | undefined,
  onPing: (ping: { id: string; from: string; type: PingType; sentAt: number }) => void
) {
  useEffect(() => {
    if (!roomCode || !mySlot) {
      return;
    }

    const pingsRef = ref(db, `rooms/${roomCode}/pings`);

    const handlePingChange = (snap: any) => {
      if (!snap.exists()) return;
      const pings = snap.val();

      Object.entries(pings).forEach(([id, ping]: [string, any]) => {
        // If the ping is from the other player and is unread
        if (ping.from !== mySlot && !ping.read) {
          // Trigger local notification callback
          onPing({ id, ...ping });
          
          // Mark as read in Firebase
          update(ref(db, `rooms/${roomCode}/pings/${id}`), { read: true });
        }
      });
    };

    const unsub = onValue(pingsRef, handlePingChange);

    return () => {
      unsub();
    };
  }, [roomCode, mySlot, onPing]);
}
