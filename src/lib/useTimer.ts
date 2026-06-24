import { useEffect, useState } from 'react';
import { useGameStore } from './useGameStore';

export function useTimer() {
  const room = useGameStore((s) => s.room);
  const [timeLeft, setTimeLeft] = useState(480);

  useEffect(() => {
    if (!room?.stageStartedAt || !room?.timerDuration) {
      return;
    }

    const tick = () => {
      const elapsed = (Date.now() - room.stageStartedAt) / 1000;
      const remaining = Math.max(0, room.timerDuration - elapsed);
      setTimeLeft(Math.floor(remaining));
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [room?.stageStartedAt, room?.timerDuration]);

  return timeLeft;
}
