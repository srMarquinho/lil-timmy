import { useEffect } from "react";
import { startScreenWakeLock } from "../robot/wakeLock.ts";

// Keeps the Pixel 4 screen awake while Lil Timmy is open in Chrome or installed as a PWA.
export function useScreenWakeLock() {
  useEffect(() => {
    const controller = startScreenWakeLock();
    return () => {
      controller.stop();
    };
  }, []);
}
