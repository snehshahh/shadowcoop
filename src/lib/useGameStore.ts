import { create } from 'zustand';

interface GameState {
  roomCode: string | null;
  room: any;
  localError: string | null;
  showDossier: boolean;
  typewriterComplete: boolean;
  lockoutTimeRemaining: number;
  
  setRoomCode: (code: string | null) => void;
  setRoom: (room: any) => void;
  setLocalError: (err: string | null) => void;
  setShowDossier: (show: boolean) => void;
  setTypewriterComplete: (complete: boolean) => void;
  setLockoutTimeRemaining: (sec: number) => void;
}

export const useGameStore = create<GameState>((set) => ({
  roomCode: null,
  room: null,
  localError: null,
  showDossier: false,
  typewriterComplete: false,
  lockoutTimeRemaining: 0,

  setRoomCode: (roomCode) => set({ roomCode }),
  setRoom: (room) => set({ room }),
  setLocalError: (localError) => set({ localError }),
  setShowDossier: (showDossier) => set({ showDossier }),
  setTypewriterComplete: (typewriterComplete) => set({ typewriterComplete }),
  setLockoutTimeRemaining: (lockoutTimeRemaining) => set({ lockoutTimeRemaining }),
}));
