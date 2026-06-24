import { ref, update, serverTimestamp } from 'firebase/database';
import { db } from '../lib/firebase';
import { usePlayer } from './usePlayer';
import { useGameStore } from '../lib/useGameStore';

export function useClues(roomCode: string | null) {
  const player = usePlayer();
  const room = useGameStore((s) => s.room);
  const setLocalError = useGameStore((s) => s.setLocalError);
  const stage = room?.currentStage ?? 0;

  async function collectClue(clueId: string) {
    if (!player || !roomCode || !room) return { error: 'NOT_INITIALIZED' };

    const clueData = room[`stage_${stage}`]?.clues?.[clueId];
    if (!clueData) return { error: 'CLUE_NOT_FOUND' };
    if (clueData.found) return { success: true }; // already found

    // 1. Check access role gating
    if (clueData.accessRole && clueData.accessRole !== player.slot) {
      const neededRole = clueData.accessRole === 'player1' ? 'Remy (Analyst)' : 'Luna (Agent)';
      setLocalError(`Only ${neededRole} can collect this clue!`);
      return { error: 'ROLE_GATED' };
    }

    // 2. Check joint clue requirements
    if (clueData.requiresBoth) {
      const player1Room = room.players?.player1?.position?.room;
      const player2Room = room.players?.player2?.position?.room;

      if (!player1Room || !player2Room || player1Room !== player2Room) {
        setLocalError('Get closer to your partner — you both need to be here for this.');
        return { error: 'NEED_PARTNER' };
      }
    }

    // 3. Write clue as found
    try {
      await update(ref(db, `rooms/${roomCode}/stage_${stage}/clues/${clueId}`), {
        found: true,
        foundBy: player.slot,
        foundAt: serverTimestamp(),
      });
      return { success: true };
    } catch (e) {
      console.error('Error collecting clue:', e);
      return { error: 'WRITE_FAILED' };
    }
  }

  return { collectClue };
}
