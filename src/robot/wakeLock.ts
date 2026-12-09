// Keeps the Pixel 4 screen awake while Lil Timmy is on screen (including installed PWA mode).
// Uses the browser Screen Wake Lock API and automatically re-acquires the lock if Android
// releases it when switching apps or pulling down notifications.

export interface WakeLockSentinelLike {
  readonly released?: boolean;
  release(): Promise<void>;
  addEventListener(type: "release", listener: () => void): void;
  removeEventListener?(type: "release", listener: () => void): void;
}

export interface WakeLockLike {
  request(type: "screen"): Promise<WakeLockSentinelLike>;
}

export interface WakeLockEnvironment {
  navigator?: { wakeLock?: WakeLockLike };
  document?: Pick<Document, "visibilityState" | "addEventListener" | "removeEventListener">;
  window?: Pick<Window, "addEventListener" | "removeEventListener">;
}

export interface ScreenWakeLockController {
  acquire: () => Promise<boolean>;
  release: () => Promise<void>;
  isActive: () => boolean;
  stop: () => void;
}

export function startScreenWakeLock(env?: WakeLockEnvironment): ScreenWakeLockController {
  const nav =
    env?.navigator ??
    (typeof navigator !== "undefined"
      ? (navigator as Navigator & { wakeLock?: WakeLockLike })
      : undefined);
  const doc = env?.document ?? (typeof document !== "undefined" ? document : undefined);
  const win = env?.window ?? (typeof window !== "undefined" ? window : undefined);

  let sentinel: WakeLockSentinelLike | null = null;
  let inFlight = false;
  let stopped = false;

  const isActive = () => sentinel !== null && sentinel.released !== true;

  const onSentinelRelease = () => {
    sentinel = null;
  };

  const acquire = async (): Promise<boolean> => {
    if (stopped || inFlight || isActive()) return isActive();
    const wakeLock = nav?.wakeLock;
    if (!wakeLock || typeof wakeLock.request !== "function") return false;
    if (doc && doc.visibilityState !== "visible") return false;

    inFlight = true;
    try {
      const next = await wakeLock.request("screen");
      if (stopped) {
        // Component unmounted while the browser was granting the lock — release it politely.
        await next.release().catch(() => {});
        return false;
      }
      sentinel = next;
      sentinel.addEventListener("release", onSentinelRelease);
      return true;
    } catch {
      // Android Battery Saver or an unfocused tab can reject Wake Lock; we'll retry on tap/focus.
      return false;
    } finally {
      inFlight = false;
    }
  };

  const release = async (): Promise<void> => {
    const current = sentinel;
    sentinel = null;
    if (!current) return;
    current.removeEventListener?.("release", onSentinelRelease);
    await current.release().catch(() => {});
  };

  const onVisibilityChange = () => {
    if (doc?.visibilityState === "visible") {
      void acquire();
    }
  };

  const onWakeTrigger = () => {
    if (!isActive()) {
      void acquire();
    }
  };

  doc?.addEventListener("visibilitychange", onVisibilityChange);
  win?.addEventListener("focus", onWakeTrigger);
  win?.addEventListener("pointerdown", onWakeTrigger, { passive: true });
  win?.addEventListener("keydown", onWakeTrigger, { passive: true });

  void acquire();

  const stop = () => {
    if (stopped) return;
    stopped = true;
    doc?.removeEventListener("visibilitychange", onVisibilityChange);
    win?.removeEventListener("focus", onWakeTrigger);
    win?.removeEventListener("pointerdown", onWakeTrigger);
    win?.removeEventListener("keydown", onWakeTrigger);
    void release();
  };

  return { acquire, release, isActive, stop };
}
