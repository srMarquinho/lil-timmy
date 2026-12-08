import { useEffect } from "react";
import { useRobotStore } from "./store/useRobotStore.ts";
import { PET_SHORTCUT_BY_KEY } from "./utils/shortcuts.ts";

export function usePresenter() {
  const drawerOpen = useRobotStore((s) => s.drawerOpen);
  const voiceStatus = useRobotStore((s) => s.voiceStatus);
  const refreshCacheStats = useRobotStore((s) => s.refreshCacheStats);

  // Refresh saved voice cache stats whenever the settings drawer opens or voice status updates
  useEffect(() => {
    if (!drawerOpen) return;
    void refreshCacheStats();
  }, [drawerOpen, voiceStatus, refreshCacheStats]);

  // Politely ask for microphone permission on load and start always-on wake-word listening.
  // Also retry on the first user tap/keypress in case the browser blocks mic auto-start before a gesture.
  useEffect(() => {
    void useRobotStore.getState().requestMicPermission();

    const onPointerDown = (ev: PointerEvent) => {
      const target = ev.target as HTMLElement | null;
      if (target?.closest("button")) return;
      useRobotStore.getState().ensureMicListening();
    };
    const onKeyDown = () => {
      useRobotStore.getState().ensureMicListening();
    };

    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("keydown", onKeyDown, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  // Periodic family face recognition greeting when camera is active
  useEffect(() => {
    const id = window.setInterval(() => {
      void useRobotStore.getState().pollVisionGreeting();
    }, 1500);
    return () => window.clearInterval(id);
  }, []);

  // Laptop keyboard shortcuts (1-4 pet, 5 stroke, 6 double-tap, E table edge, L switch EN/PT)
  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      const tag = (document.activeElement as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "SELECT") return;
      const key = ev.key.toLowerCase();
      const { pet, simEdge, toggleLanguage } = useRobotStore.getState();
      const petSpot = PET_SHORTCUT_BY_KEY[key];
      if (petSpot) pet(petSpot);
      else if (key === "e") simEdge();
      else if (key === "l") toggleLanguage();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}
