// Keeps the Pixel 4 screen awake while Lil Timmy is active (including installed PWA mode).
// Uses the browser Screen Wake Lock API, automatically re-acquires the lock if Android
// releases it when switching apps or pulling down notifications, and releases the lock
// after a configurable period of inactivity to save battery.

import type { ScreenAlwaysOnOption } from "../types.ts";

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

export interface ScreenWakeLockOptions {
  /** Milliseconds of inactivity before releasing the lock. `0` disables always-on; `null` keeps it on forever. */
  inactivityTimeoutMs?: number | null;
}

export interface ScreenWakeLockController {
  acquire: () => Promise<boolean>;
  release: () => Promise<void>;
  recordActivity: () => void;
  setInactivityTimeoutMs: (timeoutMs: number | null) => void;
  isActive: () => boolean;
  isTimedOut: () => boolean;
  stop: () => void;
}

export function screenAlwaysOnToMs(option: ScreenAlwaysOnOption): number | null {
  if (option === "always") return null;
  if (option <= 0) return 0;
  return option * 60_000;
}

function normalizeTimeoutMs(value?: number | null): number | null {
  if (value === null || value === undefined) return null;
  if (!Number.isFinite(value) || value < 0) return null;
  return value === 0 ? 0 : value;
}

export function startScreenWakeLock(
  env?: WakeLockEnvironment,
  options?: ScreenWakeLockOptions
): ScreenWakeLockController {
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
  let timedOut = false;
  let timeoutMs: number | null = normalizeTimeoutMs(options?.inactivityTimeoutMs);
  let inactivityTimer: ReturnType<typeof setTimeout> | null = null;

  const isActive = () => sentinel !== null && sentinel.released !== true;
  const isTimedOut = () => timedOut;

  const clearInactivityTimer = () => {
    if (inactivityTimer !== null) {
      globalThis.clearTimeout(inactivityTimer);
      inactivityTimer = null;
    }
  };

  const onSentinelRelease = () => {
    sentinel = null;
  };

  const release = async (): Promise<void> => {
    const current = sentinel;
    sentinel = null;
    if (!current) return;
    current.removeEventListener?.("release", onSentinelRelease);
    await current.release().catch(() => {});
  };

  const scheduleInactivityTimer = () => {
    clearInactivityTimer();
    if (stopped || timeoutMs === null || timeoutMs <= 0) return;

    inactivityTimer = globalThis.setTimeout(() => {
      inactivityTimer = null;
      if (stopped) return;
      timedOut = true;
      void release();
    }, timeoutMs);
  };

  const acquire = async (): Promise<boolean> => {
    if (stopped || inFlight || isActive() || timedOut || timeoutMs === 0) return isActive();
    const wakeLock = nav?.wakeLock;
    if (!wakeLock || typeof wakeLock.request !== "function") return false;
    if (doc && doc.visibilityState !== "visible") return false;

    inFlight = true;
    try {
      const next = await wakeLock.request("screen");
      if (stopped || timedOut || timeoutMs === 0) {
        // Stopped, disabled, or timed out while the browser was granting the lock — release it politely.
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

  const recordActivity = () => {
    if (stopped) return;
    timedOut = false;
    if (timeoutMs === 0) {
      clearInactivityTimer();
      void release();
      return;
    }
    scheduleInactivityTimer();
    if (!isActive()) {
      void acquire();
    }
  };

  const setInactivityTimeoutMs = (nextTimeoutMs: number | null) => {
    if (stopped) return;
    timeoutMs = normalizeTimeoutMs(nextTimeoutMs);
    timedOut = false;
    if (timeoutMs === 0) {
      clearInactivityTimer();
      void release();
      return;
    }
    scheduleInactivityTimer();
    if (!isActive()) {
      void acquire();
    }
  };

  const onVisibilityChange = () => {
    if (doc?.visibilityState === "visible" && !timedOut && timeoutMs !== 0) {
      void acquire();
    }
  };

  const onFocus = () => {
    if (!timedOut && timeoutMs !== 0 && !isActive()) {
      void acquire();
    }
  };

  const onUserInput = () => {
    recordActivity();
  };

  doc?.addEventListener("visibilitychange", onVisibilityChange);
  win?.addEventListener("focus", onFocus);
  win?.addEventListener("pointerdown", onUserInput, { passive: true });
  win?.addEventListener("keydown", onUserInput, { passive: true });

  if (timeoutMs !== 0) {
    scheduleInactivityTimer();
    void acquire();
  }

  const stop = () => {
    if (stopped) return;
    stopped = true;
    clearInactivityTimer();
    doc?.removeEventListener("visibilitychange", onVisibilityChange);
    win?.removeEventListener("focus", onFocus);
    win?.removeEventListener("pointerdown", onUserInput);
    win?.removeEventListener("keydown", onUserInput);
    void release();
  };

  return {
    acquire,
    release,
    recordActivity,
    setInactivityTimeoutMs,
    isActive,
    isTimedOut,
    stop,
  };
}
