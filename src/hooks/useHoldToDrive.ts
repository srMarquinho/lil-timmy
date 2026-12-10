// Hold-to-drive hook for the Gaming Remote's virtual joystick.
// Sends a body move command immediately when dragged, repeats it like a heartbeat
// while held (so the ESP32's safety timer keeps rolling smoothly), and always
// sends STOP as soon as the thumb lifts, the remote closes, or the window blurs.

import { useCallback, useEffect, useRef, useState } from "react";
import type { BleMoveCommand } from "../types.ts";
import type { DriveDirection } from "../utils/joystick.ts";

export const HOLD_DRIVE_REPEAT_MS = 350;

export interface UseHoldToDriveOptions {
  enabled: boolean;
  onMove: (cmd: BleMoveCommand) => void;
  repeatMs?: number;
}

export function useHoldToDrive({
  enabled,
  onMove,
  repeatMs = HOLD_DRIVE_REPEAT_MS,
}: UseHoldToDriveOptions) {
  const [activeDirection, setActiveDirection] = useState<DriveDirection | null>(null);
  const currentDirRef = useRef<DriveDirection | null>(null);
  const timerRef = useRef<number | null>(null);
  const onMoveRef = useRef(onMove);

  useEffect(() => {
    onMoveRef.current = onMove;
  }, [onMove]);

  const clearHeartbeat = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const setDirection = useCallback(
    (nextDir: DriveDirection | null) => {
      if (nextDir === currentDirRef.current) return;

      clearHeartbeat();
      currentDirRef.current = nextDir;
      setActiveDirection(nextDir);

      if (nextDir) {
        onMoveRef.current(nextDir);
        timerRef.current = window.setInterval(() => {
          onMoveRef.current(nextDir);
        }, repeatMs);
      } else {
        onMoveRef.current("STOP");
      }
    },
    [clearHeartbeat, repeatMs]
  );

  const stop = useCallback(() => {
    setDirection(null);
  }, [setDirection]);

  // Safety stop whenever the remote closes or the browser loses focus
  useEffect(() => {
    if (!enabled) {
      stop();
      return;
    }
    window.addEventListener("blur", stop);
    return () => {
      window.removeEventListener("blur", stop);
      stop();
    };
  }, [enabled, stop]);

  return {
    activeDirection,
    setDirection,
    stop,
  };
}
