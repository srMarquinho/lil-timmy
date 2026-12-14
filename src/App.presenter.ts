import { useEffect } from "react";
import { useScreenWakeLock } from "./hooks/useScreenWakeLock.ts";
import { useRobotStore } from "./store/useRobotStore.ts";
import { PET_SHORTCUT_BY_KEY } from "./utils/shortcuts.ts";

export function usePresenter() {
  useScreenWakeLock();

  const drawerOpen = useRobotStore((s) => s.drawerOpen);
  const voiceStatus = useRobotStore((s) => s.voiceStatus);
  const refreshCacheStats = useRobotStore((s) => s.refreshCacheStats);

  // Refresh saved voice cache stats whenever the settings drawer opens or voice status updates
  useEffect(() => {
    if (!drawerOpen) return;
    void refreshCacheStats();
  }, [drawerOpen, voiceStatus, refreshCacheStats]);

  // Politely ask for microphone permission on load, start the 2.5-minute standby clock,
  // and wake Lil Timmy back up whenever the user taps or presses a key.
  useEffect(() => {
    useRobotStore.getState().recordInteraction();
    void useRobotStore.getState().requestMicPermission();

    const onPointerDown = (ev: PointerEvent) => {
      const store = useRobotStore.getState();
      store.recordInteraction();
      const target = ev.target as HTMLElement | null;
      if (target?.closest("button")) return;
      store.ensureMicListening();
    };
    const onKeyDown = () => {
      const store = useRobotStore.getState();
      store.recordInteraction();
      store.ensureMicListening();
    };

    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("keydown", onKeyDown, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  // Keep the AI Brain status pill in sync immediately if Wi-Fi drops or returns
  useEffect(() => {
    const syncOnline = () => {
      useRobotStore.getState().syncNetworkOnline(navigator.onLine);
    };
    syncOnline();
    window.addEventListener("online", syncOnline);
    window.addEventListener("offline", syncOnline);
    return () => {
      window.removeEventListener("online", syncOnline);
      window.removeEventListener("offline", syncOnline);
    };
  }, []);

  // Periodic family face recognition greeting when camera is active
  useEffect(() => {
    const id = window.setInterval(() => {
      void useRobotStore.getState().pollVisionGreeting();
    }, 1500);
    return () => window.clearInterval(id);
  }, []);

  // Laptop keyboard shortcuts (1-4 pet, 5 stroke, 6 double-tap, E table edge, W wall bump, L switch EN/PT)
  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      const tag = (document.activeElement as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "SELECT") return;
      const key = ev.key.toLowerCase();
      const { pet, simEdge, simBump, toggleLanguage } = useRobotStore.getState();
      const petSpot = PET_SHORTCUT_BY_KEY[key];
      if (petSpot) pet(petSpot);
      else if (key === "e") simEdge();
      else if (key === "w") simBump();
      else if (key === "l") toggleLanguage();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}
