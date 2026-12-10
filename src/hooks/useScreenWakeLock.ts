import { useEffect, useRef } from "react";
import {
  screenAlwaysOnToMs,
  startScreenWakeLock,
  type ScreenWakeLockController,
} from "../robot/wakeLock.ts";
import { useRobotStore } from "../store/useRobotStore.ts";

// Keeps the Pixel 4 screen awake while Lil Timmy is active, then lets the
// screen turn off automatically after the chosen inactivity timeout.
export function useScreenWakeLock() {
  const screenAlwaysOnMinutes = useRobotStore((s) => s.settings.screenAlwaysOnMinutes);
  const interactionCount = useRobotStore((s) => s.interactionCount);
  const controllerRef = useRef<ScreenWakeLockController | null>(null);

  useEffect(() => {
    const initialTimeoutMs = screenAlwaysOnToMs(
      useRobotStore.getState().settings.screenAlwaysOnMinutes
    );
    const controller = startScreenWakeLock(undefined, {
      inactivityTimeoutMs: initialTimeoutMs,
    });
    controllerRef.current = controller;
    return () => {
      controllerRef.current = null;
      controller.stop();
    };
  }, []);

  useEffect(() => {
    controllerRef.current?.setInactivityTimeoutMs(screenAlwaysOnToMs(screenAlwaysOnMinutes));
  }, [screenAlwaysOnMinutes]);

  useEffect(() => {
    if (interactionCount === 0) return;
    controllerRef.current?.recordActivity();
  }, [interactionCount]);
}
