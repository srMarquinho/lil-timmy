import { afterEach, describe, expect, it, vi } from "vitest";
import {
  Ears,
  RESTART_DELAY_MS,
  classifyMicError,
  extractWakeCommand,
  requestMicPermission,
} from "../ears.ts";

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

  it("supports idempotent start() and stop() for always-on listening", () => {
    const instances = stubSpeechRecognition();
    const onStateChange = vi.fn();
    const ears = new Ears(vi.fn(), onStateChange);
    const rec = instances[0];

    expect(ears.start()).toBe(true);
    expect(ears.start()).toBe(true);
    expect(rec.start).toHaveBeenCalledTimes(1);
    expect(onStateChange).toHaveBeenCalledTimes(1);

    ears.stop();
    expect(ears.listening).toBe(false);
    expect(rec.stop).toHaveBeenCalledTimes(1);
    expect(onStateChange).toHaveBeenLastCalledWith(false);
  });

  it("recovers with a delayed restart if unmuting after speech races with onend", () => {
    vi.useFakeTimers();
    const instances = stubSpeechRecognition();
    const ears = new Ears(vi.fn());
    const rec = instances[0];

    ears.start();
    ears.setMutedForSpeech(true);

    // Simulate InvalidStateError if Chrome hasn't finished stopping yet when unmuting
    rec.start.mockImplementationOnce(() => {
      throw new DOMException("already started", "InvalidStateError");
    });
    ears.setMutedForSpeech(false);

    vi.advanceTimersByTime(RESTART_DELAY_MS);
    expect(rec.start).toHaveBeenCalledTimes(3);
  });
});

describe("extractWakeCommand (Hey {robotName} wake word)", () => {
  it("matches 'Hey {robotName}' in English with or without a trailing command", () => {
    expect(extractWakeCommand("Hey Naruto.", "Naruto")).toEqual({
      matched: true,
      command: "",
    });
    expect(extractWakeCommand("Hey Naruto, tell me a joke", "Naruto")).toEqual({
      matched: true,
      command: "tell me a joke",
    });
    expect(extractWakeCommand("um hey naruto dance!", "Naruto")).toEqual({
      matched: true,
      command: "dance!",
    });
  });

  it("adapts automatically to multi-word or renamed robots", () => {
    expect(extractWakeCommand("Hey Lil Timmy, make a ninja face", "Lil Timmy")).toEqual({
      matched: true,
      command: "make a ninja face",
    });
    expect(extractWakeCommand("Hey Astro, spin around", "Astro")).toEqual({
      matched: true,
      command: "spin around",
    });
    // Blank robot name falls back safely to Lil Timmy
    expect(extractWakeCommand("Hey Lil Timmy, dance", "   ")).toEqual({
      matched: true,
      command: "dance",
    });
  });

  it("works in Brazilian Portuguese and preserves accents in the command", () => {
    expect(extractWakeCommand("Ei Naruto, fala português", "Naruto")).toEqual({
      matched: true,
      command: "fala português",
    });
    expect(extractWakeCommand("Oi Naruto! Conta uma piada", "Naruto")).toEqual({
      matched: true,
      command: "Conta uma piada",
    });
    expect(extractWakeCommand("Ei Robô, dança!", "Robô")).toEqual({
      matched: true,
      command: "dança!",
    });
  });

  it("matches common speech-to-text variations of 'Hey, Lil Timmy' in EN and PT-BR", () => {
    // Google Speech Recognition often expands "Lil" to "little", merges words, or drops "Lil"
    expect(extractWakeCommand("Hey little Timmy, tell me a joke", "Lil Timmy")).toEqual({
      matched: true,
      command: "tell me a joke",
    });
    expect(extractWakeCommand("Hey Lil' Timmy, dance", "Lil Timmy")).toEqual({
      matched: true,
      command: "dance",
    });
    expect(extractWakeCommand("Hey Liltimmy, spin around", "Lil Timmy")).toEqual({
      matched: true,
      command: "spin around",
    });
    expect(extractWakeCommand("Hey Timmy, jump", "Lil Timmy")).toEqual({
      matched: true,
      command: "jump",
    });
    // Common greeting wake words and slight phonetic mishearings
    expect(extractWakeCommand("Hi Lil Timmy, tell me a joke", "Lil Timmy")).toEqual({
      matched: true,
      command: "tell me a joke",
    });
    expect(extractWakeCommand("OK Lil Timmy", "Lil Timmy")).toEqual({
      matched: true,
      command: "",
    });
    expect(extractWakeCommand("Hey Lil Timi, dance", "Lil Timmy")).toEqual({
      matched: true,
      command: "dance",
    });
    // Brazilian Portuguese greetings
    expect(extractWakeCommand("E aí Lil Timmy, conta uma piada", "Lil Timmy")).toEqual({
      matched: true,
      command: "conta uma piada",
    });
    expect(extractWakeCommand("Olá Little Timmy!", "Lil Timmy")).toEqual({
      matched: true,
      command: "",
    });
  });

  it("ignores background speech that does not address the robot with the wake phrase", () => {
    expect(extractWakeCommand("tell me a joke", "Naruto")).toEqual({
      matched: false,
      command: "",
    });
    expect(extractWakeCommand("Naruto is my favourite anime", "Naruto")).toEqual({
      matched: false,
      command: "",
    });
    expect(extractWakeCommand("Hey Buddy, pass the salt", "Naruto")).toEqual({
      matched: false,
      command: "",
    });
    expect(extractWakeCommand("Hey Buddy, pass the salt", "Lil Timmy")).toEqual({
      matched: false,
      command: "",
    });
    expect(extractWakeCommand("   ", "Naruto")).toEqual({
      matched: false,
      command: "",
    });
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
