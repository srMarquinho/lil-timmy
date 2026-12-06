import { afterEach, describe, expect, it, vi } from "vitest";
import { Ears, RESTART_DELAY_MS, classifyMicError, requestMicPermission } from "../ears.ts";

interface FakeRecognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((ev: { resultIndex?: number; results: ArrayLike<{ isFinal: boolean; 0?: { transcript?: string } }> }) => void) | null;
  onerror: ((ev?: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: ReturnType<typeof vi.fn>;
  stop: ReturnType<typeof vi.fn>;
}

function stubSpeechRecognition(userAgent = "Mozilla/5.0 (Macintosh)") {
  const instances: FakeRecognition[] = [];

  class MockSpeechRecognition implements FakeRecognition {
    continuous = false;
    interimResults = false;
    lang = "";
    onresult: FakeRecognition["onresult"] = null;
    onerror: FakeRecognition["onerror"] = null;
    onend: FakeRecognition["onend"] = null;
    start = vi.fn();
    stop = vi.fn();

    constructor() {
      instances.push(this);
    }
  }

  vi.stubGlobal("window", { webkitSpeechRecognition: MockSpeechRecognition });
  vi.stubGlobal("navigator", { userAgent });

  return instances;
}

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("classifyMicError", () => {
  it("ignores benign speech timeout and abort events", () => {
    expect(classifyMicError("no-speech")).toBeNull();
    expect(classifyMicError("aborted")).toBeNull();
    expect(classifyMicError(undefined)).toBeNull();
  });

  it("classifies fatal microphone errors clearly", () => {
    expect(classifyMicError("not-allowed")).toBe("not-allowed");
    expect(classifyMicError("service-not-allowed")).toBe("not-allowed");
    expect(classifyMicError("audio-capture")).toBe("no-mic");
    expect(classifyMicError("network")).toBe("network");
    expect(classifyMicError("bad-grammar")).toBe("unknown");
  });
});

describe("Ears (bilingual speech recognition)", () => {
  it("stops listening and reports fatal errors instead of looping forever", () => {
    vi.useFakeTimers();
    const instances = stubSpeechRecognition();
    const onStateChange = vi.fn();
    const onError = vi.fn();
    const ears = new Ears(vi.fn(), onStateChange, onError);

    ears.toggle();
    expect(ears.listening).toBe(true);
    expect(onStateChange).toHaveBeenLastCalledWith(true);

    const rec = instances[0];
    rec.onerror?.({ error: "not-allowed" });
    rec.onend?.();
    vi.advanceTimersByTime(RESTART_DELAY_MS * 2);

    expect(ears.listening).toBe(false);
    expect(onStateChange).toHaveBeenLastCalledWith(false);
    expect(onError).toHaveBeenCalledWith("not-allowed");
    expect(rec.start).toHaveBeenCalledTimes(1);
  });

  it("disables continuous mode on Android and delays restarts in onend", () => {
    vi.useFakeTimers();
    const instances = stubSpeechRecognition(
      "Mozilla/5.0 (Linux; Android 13; Pixel 4) AppleWebKit/537.36 Chrome/120.0.0.0 Mobile"
    );
    const ears = new Ears(vi.fn());
    const rec = instances[0];

    expect(rec.continuous).toBe(false);

    ears.toggle();
    expect(rec.start).toHaveBeenCalledTimes(1);

    rec.onend?.();
    // Should not restart synchronously inside onend
    expect(rec.start).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(RESTART_DELAY_MS);
    expect(rec.start).toHaveBeenCalledTimes(2);
  });

  it("cancels pending restart timers when the user turns the mic off", () => {
    vi.useFakeTimers();
    const instances = stubSpeechRecognition();
    const ears = new Ears(vi.fn());
    const rec = instances[0];

    ears.toggle();
    rec.onend?.();
    ears.toggle(); // turn off before restart timer fires

    vi.advanceTimersByTime(RESTART_DELAY_MS * 2);
    expect(rec.start).toHaveBeenCalledTimes(1);
  });

  it("keeps listening and restarts after benign no-speech errors", () => {
    vi.useFakeTimers();
    const instances = stubSpeechRecognition();
    const onError = vi.fn();
    const ears = new Ears(vi.fn(), undefined, onError);
    const rec = instances[0];

    ears.toggle();
    rec.onerror?.({ error: "no-speech" });
    rec.onend?.();
    vi.advanceTimersByTime(RESTART_DELAY_MS);

    expect(ears.listening).toBe(true);
    expect(onError).not.toHaveBeenCalled();
    expect(rec.start).toHaveBeenCalledTimes(2);
  });
});

describe("requestMicPermission", () => {
  it("requests audio permission on prompt and immediately releases the stream tracks", async () => {
    const stopTrack = vi.fn();
    const getUserMedia = vi.fn().mockResolvedValue({
      getTracks: () => [{ stop: stopTrack }],
    });
    const query = vi.fn().mockResolvedValue({ state: "prompt" });

    vi.stubGlobal("navigator", {
      permissions: { query },
      mediaDevices: { getUserMedia },
    });

    const result = await requestMicPermission();
    expect(result).toBe("granted");
    expect(getUserMedia).toHaveBeenCalledWith({ audio: true });
    expect(stopTrack).toHaveBeenCalledTimes(1);
  });

  it("returns granted immediately without calling getUserMedia if already granted", async () => {
    const getUserMedia = vi.fn();
    const query = vi.fn().mockResolvedValue({ state: "granted" });

    vi.stubGlobal("navigator", {
      permissions: { query },
      mediaDevices: { getUserMedia },
    });

    const result = await requestMicPermission();
    expect(result).toBe("granted");
    expect(getUserMedia).not.toHaveBeenCalled();
  });

  it("returns denied without prompting again if already denied", async () => {
    const getUserMedia = vi.fn();
    const query = vi.fn().mockResolvedValue({ state: "denied" });

    vi.stubGlobal("navigator", {
      permissions: { query },
      mediaDevices: { getUserMedia },
    });

    const result = await requestMicPermission();
    expect(result).toBe("denied");
    expect(getUserMedia).not.toHaveBeenCalled();
  });

  it("returns unavailable when mediaDevices is missing", async () => {
    vi.stubGlobal("navigator", {});
    const result = await requestMicPermission();
    expect(result).toBe("unavailable");
  });
});
