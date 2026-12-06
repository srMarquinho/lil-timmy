import { useEffect } from "react";
import { useRobotStore } from "./store/useRobotStore.ts";

export function usePresenter() {
  const drawerOpen = useRobotStore((s) => s.drawerOpen);
  const voiceStatus = useRobotStore((s) => s.voiceStatus);
  const refreshCacheStats = useRobotStore((s) => s.refreshCacheStats);

  // Refresh saved voice cache stats whenever the settings drawer opens or voice status updates
  useEffect(() => {
    if (!drawerOpen) return;
    void refreshCacheStats();
  }, [drawerOpen, voiceStatus, refreshCacheStats]);

  // Politely ask for microphone permission on load so the phone prompts early
  useEffect(() => {
    void useRobotStore.getState().requestMicPermission();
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
      if (key === "1") pet("head");
      else if (key === "2") pet("left_cheek");
      else if (key === "3") pet("right_cheek");
      else if (key === "4") pet("back");
      else if (key === "5") pet("stroke");
      else if (key === "6") pet("double_tap");
      else if (key === "e") simEdge();
      else if (key === "l") toggleLanguage();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}
