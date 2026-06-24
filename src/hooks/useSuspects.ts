import { ref, update, serverTimestamp } from 'firebase/database';
import { db } from '../lib/firebase';
import { usePlayer } from './usePlayer';
import { useGameStore } from '../lib/useGameStore';
import { STAGES } from '../lib/gameData';

export function useSuspects(roomCode: string | null) {
  const player = usePlayer();
  const room = useGameStore((s) => s.room);
  const stage = room?.currentStage ?? 0;

  async function selectAccusation(suspectId: string) {
    if (!player || !roomCode || room === null) return;
    
    // Check if currently locked out
    const accusation = room[`stage_${stage}`]?.accusation;
    if (accusation?.lockoutStartedAt) {
      const elapsed = (Date.now() - accusation.lockoutStartedAt) / 1000;
      if (elapsed < 90) return; // locked out
    }

    await update(ref(db, `rooms/${roomCode}/stage_${stage}/accusation`), {
      [`${player.slot}Choice`]: suspectId,
    });
  }

  // Check if choices match and process resolution
  // This can be invoked by player1 to act as the single source of truth resolution
  async function verifyAccusations() {
    if (!roomCode || !room || !player) return;

    const currentStageData = room[`stage_${stage}`];
    const accusation = currentStageData?.accusation;
    if (!accusation) return;

    const p1Choice = accusation.player1Choice;
    const p2Choice = accusation.player2Choice;

    if (p1Choice && p2Choice && p1Choice === p2Choice && !accusation.confirmed && !accusation.lockoutStartedAt) {
      // Both made the same choice!
      const correctSuspects = STAGES[stage].correctAccusation;
      const isCorrect = correctSuspects.includes(p1Choice);

      if (isCorrect) {
        // Correct accusation! Update Firebase
        const updates: Record<string, any> = {};
        updates[`rooms/${roomCode}/stage_${stage}/accusation/confirmed`] = true;
        updates[`rooms/${roomCode}/stage_${stage}/solved`] = true;
        updates[`rooms/${roomCode}/stage_${stage}/solvedAt`] = serverTimestamp();
        updates[`rooms/${roomCode}/status`] = 'solved';
        await update(ref(db), updates);
      } else {
        // Wrong accusation! Trigger a 90s lockout
        await update(ref(db, `rooms/${roomCode}/stage_${stage}/accusation`), {
          wrong_count: (accusation.wrong_count ?? 0) + 1,
          lockoutStartedAt: serverTimestamp(),
        });
      }
    }
  }

  async function resetLockout() {
    if (!roomCode || !room) return;
    await update(ref(db, `rooms/${roomCode}/stage_${stage}/accusation`), {
      player1Choice: null,
      player2Choice: null,
      lockoutStartedAt: null,
    });
  }

  return { selectAccusation, verifyAccusations, resetLockout };
}
