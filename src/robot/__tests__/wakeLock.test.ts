import { afterEach, describe, expect, it, vi } from "vitest";
import {
  screenAlwaysOnToMs,
  startScreenWakeLock,
  type WakeLockEnvironment,
  type WakeLockSentinelLike,
} from "../wakeLock.ts";

function createFakeTarget() {
  const listeners = new Map<string, Set<() => void>>();
  return {
    addEventListener: vi.fn((type: string, fn: EventListenerOrEventListenerObject) => {
      if (typeof fn !== "function") return;
      const set = listeners.get(type) ?? new Set();
      set.add(fn as () => void);
      listeners.set(type, set);
    }),
    removeEventListener: vi.fn((type: string, fn: EventListenerOrEventListenerObject) => {
      if (typeof fn !== "function") return;
      listeners.get(type)?.delete(fn as () => void);
    }),
    dispatch(type: string) {
      for (const fn of [...(listeners.get(type) ?? [])]) {
        fn();
      }
    },
    listenerCount(type: string) {
      return listeners.get(type)?.size ?? 0;
    },
  };
}

function createFakeSentinel(): WakeLockSentinelLike & { triggerSystemRelease: () => void } {
  const releaseListeners = new Set<() => void>();
  let released = false;

  const sentinel: WakeLockSentinelLike & { triggerSystemRelease: () => void } = {
    get released() {
      return released;
    },
    release: vi.fn(async () => {
      if (released) return;
      released = true;
      for (const fn of [...releaseListeners]) fn();
    }),
    addEventListener: vi.fn((_type: "release", fn: () => void) => {
      releaseListeners.add(fn);
    }),
    removeEventListener: vi.fn((_type: "release", fn: () => void) => {
      releaseListeners.delete(fn);
    }),
    triggerSystemRelease() {
      released = true;
      for (const fn of [...releaseListeners]) fn();
    },
  };

  return sentinel;
}

function flushMicrotasks() {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, 0);
  });
}

describe("startScreenWakeLock", () => {
  it("requests a screen wake lock on start when the page is visible", async () => {
    const sentinel = createFakeSentinel();
    const request = vi.fn(async () => sentinel);
    const fakeDoc = createFakeTarget();
    const fakeWin = createFakeTarget();

    const env: WakeLockEnvironment = {
      navigator: { wakeLock: { request } },
      document: {
        visibilityState: "visible",
        addEventListener: fakeDoc.addEventListener as unknown as Document["addEventListener"],
        removeEventListener:
          fakeDoc.removeEventListener as unknown as Document["removeEventListener"],
      },
      window: {
        addEventListener: fakeWin.addEventListener as unknown as Window["addEventListener"],
        removeEventListener:
          fakeWin.removeEventListener as unknown as Window["removeEventListener"],
      },
    };

    const controller = startScreenWakeLock(env);
    await flushMicrotasks();

    expect(request).toHaveBeenCalledTimes(1);
    expect(request).toHaveBeenCalledWith("screen");
    expect(controller.isActive()).toBe(true);

    // Extra tap while already locked should not request a duplicate lock
    fakeWin.dispatch("pointerdown");
    await flushMicrotasks();
    expect(request).toHaveBeenCalledTimes(1);

    controller.stop();
  });

  it("re-acquires the wake lock when returning to the app after Android releases it", async () => {
    const first = createFakeSentinel();
    const second = createFakeSentinel();
    const request = vi.fn<() => Promise<WakeLockSentinelLike>>()
      .mockResolvedValueOnce(first)
      .mockResolvedValueOnce(second);

    const fakeDoc = createFakeTarget();
    const fakeWin = createFakeTarget();
    let visibilityState: DocumentVisibilityState = "visible";

    const controller = startScreenWakeLock({
      navigator: { wakeLock: { request } },
      document: {
        get visibilityState() {
          return visibilityState;
        },
        addEventListener: fakeDoc.addEventListener as unknown as Document["addEventListener"],
        removeEventListener:
          fakeDoc.removeEventListener as unknown as Document["removeEventListener"],
      },
      window: {
        addEventListener: fakeWin.addEventListener as unknown as Window["addEventListener"],
        removeEventListener:
          fakeWin.removeEventListener as unknown as Window["removeEventListener"],
      },
    });
    await flushMicrotasks();
    expect(controller.isActive()).toBe(true);

    // Simulate switching away: page hides and Android releases the wake lock
    visibilityState = "hidden";
    first.triggerSystemRelease();
    fakeDoc.dispatch("visibilitychange");
    await flushMicrotasks();
    expect(controller.isActive()).toBe(false);
    expect(request).toHaveBeenCalledTimes(1);

    // Simulate returning to the installed PWA: page becomes visible again
    visibilityState = "visible";
    fakeDoc.dispatch("visibilitychange");
    await flushMicrotasks();
    expect(request).toHaveBeenCalledTimes(2);
    expect(controller.isActive()).toBe(true);

    controller.stop();
  });

  it("retries on user tap if the initial wake lock request was rejected", async () => {
    const sentinel = createFakeSentinel();
    const request = vi.fn<() => Promise<WakeLockSentinelLike>>()
      .mockRejectedValueOnce(new Error("NotAllowedError"))
      .mockResolvedValueOnce(sentinel);

    const fakeDoc = createFakeTarget();
    const fakeWin = createFakeTarget();

    const controller = startScreenWakeLock({
      navigator: { wakeLock: { request } },
      document: {
        visibilityState: "visible",
        addEventListener: fakeDoc.addEventListener as unknown as Document["addEventListener"],
        removeEventListener:
          fakeDoc.removeEventListener as unknown as Document["removeEventListener"],
      },
      window: {
        addEventListener: fakeWin.addEventListener as unknown as Window["addEventListener"],
        removeEventListener:
          fakeWin.removeEventListener as unknown as Window["removeEventListener"],
      },
    });
    await flushMicrotasks();
    expect(controller.isActive()).toBe(false);

    // User taps the Pixel 4 screen -> retries and locks the screen awake
    fakeWin.dispatch("pointerdown");
    await flushMicrotasks();
    expect(request).toHaveBeenCalledTimes(2);
    expect(controller.isActive()).toBe(true);

    controller.stop();
  });

  it("fails gracefully when the browser does not support Screen Wake Lock", async () => {
    const fakeDoc = createFakeTarget();
    const fakeWin = createFakeTarget();

    const controller = startScreenWakeLock({
      navigator: {},
      document: {
        visibilityState: "visible",
        addEventListener: fakeDoc.addEventListener as unknown as Document["addEventListener"],
        removeEventListener:
          fakeDoc.removeEventListener as unknown as Document["removeEventListener"],
      },
      window: {
        addEventListener: fakeWin.addEventListener as unknown as Window["addEventListener"],
        removeEventListener:
          fakeWin.removeEventListener as unknown as Window["removeEventListener"],
      },
    });

    await expect(controller.acquire()).resolves.toBe(false);
    expect(controller.isActive()).toBe(false);
    controller.stop();
  });

  it("releases the sentinel and cleans up listeners on stop (even if stopped mid-request)", async () => {
    const lateSentinel = createFakeSentinel();
    let resolveRequest!: (s: WakeLockSentinelLike) => void;
    const request = vi.fn(
      () =>
        new Promise<WakeLockSentinelLike>((resolve) => {
          resolveRequest = resolve;
        })
    );

    const fakeDoc = createFakeTarget();
    const fakeWin = createFakeTarget();

    const controller = startScreenWakeLock({
      navigator: { wakeLock: { request } },
      document: {
        visibilityState: "visible",
        addEventListener: fakeDoc.addEventListener as unknown as Document["addEventListener"],
        removeEventListener:
          fakeDoc.removeEventListener as unknown as Document["removeEventListener"],
      },
      window: {
        addEventListener: fakeWin.addEventListener as unknown as Window["addEventListener"],
        removeEventListener:
          fakeWin.removeEventListener as unknown as Window["removeEventListener"],
      },
    });

    // Stop before the promise resolves
    controller.stop();
    expect(fakeDoc.listenerCount("visibilitychange")).toBe(0);
    expect(fakeWin.listenerCount("focus")).toBe(0);
    expect(fakeWin.listenerCount("pointerdown")).toBe(0);
    expect(fakeWin.listenerCount("keydown")).toBe(0);

    // Late sentinel should be released immediately instead of leaking a wake lock
    resolveRequest(lateSentinel);
    await flushMicrotasks();
    expect(lateSentinel.release).toHaveBeenCalledTimes(1);
    expect(controller.isActive()).toBe(false);
  });
});

describe("screenAlwaysOnToMs & inactivity timeout", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("converts settings options to milliseconds, 0 for off, and null for always", () => {
    expect(screenAlwaysOnToMs(0)).toBe(0);
    expect(screenAlwaysOnToMs(5)).toBe(300_000);
    expect(screenAlwaysOnToMs(30)).toBe(1_800_000);
    expect(screenAlwaysOnToMs(120)).toBe(7_200_000);
    expect(screenAlwaysOnToMs("always")).toBeNull();
  });

  it("releases the wake lock after 30 minutes of inactivity and wakes back up on user activity", async () => {
    vi.useFakeTimers();
    const first = createFakeSentinel();
    const second = createFakeSentinel();
    const request = vi.fn<() => Promise<WakeLockSentinelLike>>()
      .mockResolvedValueOnce(first)
      .mockResolvedValueOnce(second);

    const fakeDoc = createFakeTarget();
    const fakeWin = createFakeTarget();

    const controller = startScreenWakeLock(
      {
        navigator: { wakeLock: { request } },
        document: {
          visibilityState: "visible",
          addEventListener: fakeDoc.addEventListener as unknown as Document["addEventListener"],
          removeEventListener:
            fakeDoc.removeEventListener as unknown as Document["removeEventListener"],
        },
        window: {
          addEventListener: fakeWin.addEventListener as unknown as Window["addEventListener"],
          removeEventListener:
            fakeWin.removeEventListener as unknown as Window["removeEventListener"],
        },
      },
      { inactivityTimeoutMs: 30 * 60_000 }
    );

    await Promise.resolve();
    expect(controller.isActive()).toBe(true);
    expect(controller.isTimedOut()).toBe(false);

    // Activity at 20 minutes resets the 30-minute countdown
    vi.advanceTimersByTime(20 * 60_000);
    controller.recordActivity();
    expect(controller.isActive()).toBe(true);

    // Still awake 29 minutes after that activity
    vi.advanceTimersByTime(29 * 60_000);
    expect(controller.isActive()).toBe(true);
    expect(controller.isTimedOut()).toBe(false);

    // Hits 30 minutes of inactivity -> releases wake lock so Android can sleep the screen
    vi.advanceTimersByTime(60_000);
    await Promise.resolve();
    expect(first.release).toHaveBeenCalledTimes(1);
    expect(controller.isActive()).toBe(false);
    expect(controller.isTimedOut()).toBe(true);

    // Background focus/visibility events should NOT re-lock while timed out
    fakeWin.dispatch("focus");
    fakeDoc.dispatch("visibilitychange");
    await Promise.resolve();
    expect(request).toHaveBeenCalledTimes(1);
    expect(controller.isActive()).toBe(false);

    // User taps the screen -> clears timeout and re-acquires wake lock
    fakeWin.dispatch("pointerdown");
    await Promise.resolve();
    expect(request).toHaveBeenCalledTimes(2);
    expect(controller.isActive()).toBe(true);
    expect(controller.isTimedOut()).toBe(false);

    controller.stop();
  });

  it("does not acquire a wake lock when disabled (0) and updates dynamically via setInactivityTimeoutMs", async () => {
    vi.useFakeTimers();
    const sentinel = createFakeSentinel();
    const request = vi.fn(async () => sentinel);
    const fakeDoc = createFakeTarget();
    const fakeWin = createFakeTarget();

    const controller = startScreenWakeLock(
      {
        navigator: { wakeLock: { request } },
        document: {
          visibilityState: "visible",
          addEventListener: fakeDoc.addEventListener as unknown as Document["addEventListener"],
          removeEventListener:
            fakeDoc.removeEventListener as unknown as Document["removeEventListener"],
        },
        window: {
          addEventListener: fakeWin.addEventListener as unknown as Window["addEventListener"],
          removeEventListener:
            fakeWin.removeEventListener as unknown as Window["removeEventListener"],
        },
      },
      { inactivityTimeoutMs: 0 }
    );

    await Promise.resolve();
    expect(request).not.toHaveBeenCalled();
    expect(controller.isActive()).toBe(false);

    // Tapping while disabled keeps it disabled
    fakeWin.dispatch("pointerdown");
    await Promise.resolve();
    expect(request).not.toHaveBeenCalled();

    // Switching to 5 minutes acquires immediately and releases after 5 minutes
    controller.setInactivityTimeoutMs(5 * 60_000);
    await Promise.resolve();
    expect(request).toHaveBeenCalledTimes(1);
    expect(controller.isActive()).toBe(true);

    // Switching back to 0 (off) releases immediately
    controller.setInactivityTimeoutMs(0);
    await Promise.resolve();
    expect(sentinel.release).toHaveBeenCalledTimes(1);
    expect(controller.isActive()).toBe(false);

    controller.stop();
  });
});
