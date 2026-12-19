import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DEFAULT_CONFIG,
  STORAGE_KEY,
  buildGeminiEndpoint,
  buildGeminiInteractionsEndpoint,
  loadSettings,
  normalizeApiKey,
} from "../config.ts";

describe("Face style defaults and safe config loading", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  });

  it("defaults to Cozmo Glow with the original cyan and midnight navy colors", () => {
    expect(DEFAULT_CONFIG.faceStyle).toBe("cozmo");
    expect(DEFAULT_CONFIG.eyeColor).toBe("#50d2ff");
    expect(DEFAULT_CONFIG.bgColor).toBe("#121622");
  });

  it("normalizes quoted API keys and builds Gemini endpoints", () => {
    expect(normalizeApiKey('  "AQ.Ab8RN6TestKey"  ')).toBe("AQ.Ab8RN6TestKey");

    const aqEndpoint = buildGeminiEndpoint("gemini-3.5-flash-lite", '"AQ.Ab8RN6TestKey"');
    expect(aqEndpoint.url).toBe(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=AQ.Ab8RN6TestKey"
    );
    expect(aqEndpoint.headers["x-goog-api-key"]).toBeUndefined();

    const aiStudioEndpoint = buildGeminiEndpoint("gemini-3.5-flash-lite", "AIzaSyFakeKey");
    expect(aiStudioEndpoint.url).toBe(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=AIzaSyFakeKey"
    );

    const interactionsEndpoint = buildGeminiInteractionsEndpoint('"AQ.Ab8RN6TestKey"');
    expect(interactionsEndpoint.url).toBe(
      "https://generativelanguage.googleapis.com/v1beta/interactions?key=AQ.Ab8RN6TestKey"
    );
    expect(interactionsEndpoint.headers["x-goog-api-key"]).toBeUndefined();
  });

  it("falls back to cozmo when saved settings omit or invalidate faceStyle", () => {
    const store = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
    });

    store.set(STORAGE_KEY, JSON.stringify({ robotName: "Timmy" }));
    expect(loadSettings().faceStyle).toBe("cozmo");

    store.set(STORAGE_KEY, JSON.stringify({ faceStyle: "not_a_real_style" }));
    expect(loadSettings().faceStyle).toBe("cozmo");

    store.set(STORAGE_KEY, JSON.stringify({ faceStyle: "pixel" }));
    expect(loadSettings().faceStyle).toBe("pixel");
  });

  it("restores default robotName and ownerName when saved values are blank", () => {
    const store = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
    });

    store.set(STORAGE_KEY, JSON.stringify({ robotName: "   ", ownerName: "" }));
    const loaded = loadSettings();
    expect(loaded.robotName).toBe(DEFAULT_CONFIG.robotName);
    expect(loaded.ownerName).toBe(DEFAULT_CONFIG.ownerName);
  });

  it("uses VITE_GEMINI_API_KEY as a fallback unless overridden in localStorage", () => {
    const store = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
    });
    vi.stubEnv("VITE_GEMINI_API_KEY", "test-env-key");

    expect(loadSettings().geminiApiKey).toBe("test-env-key");

    store.set(STORAGE_KEY, JSON.stringify({ geminiApiKey: "" }));
    expect(loadSettings().geminiApiKey).toBe("test-env-key");

    store.set(STORAGE_KEY, JSON.stringify({ geminiApiKey: "custom-local-key" }));
    expect(loadSettings().geminiApiKey).toBe("custom-local-key");
  });

  it("merges all 22 default voice presets, validates voicePreset, and merges systemVoice", () => {
    const store = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
    });

    expect(DEFAULT_CONFIG.geminiModel).toBe("gemini-3.5-flash-lite");

    store.set(
      STORAGE_KEY,
      JSON.stringify({
        geminiModel: "gemini-2.5-flash",
        voicePreset: "deleted_voice",
        voicePresets: {
          normal: { pitch: 1.9, rate: 1.9 },
          robot: { pitch: 0.72, rate: 0.92 },
          my_custom_voice: { pitch: 1.3, rate: 1.1 },
        },
        systemVoice: { en: "my-en-voice" },
      })
    );

    const loaded = loadSettings();
    expect(loaded.geminiModel).toBe("gemini-3.5-flash-lite");
    expect(Object.keys(loaded.voicePresets)).toHaveLength(23);
    expect(loaded.voicePresets.normal.pitch).toBe(DEFAULT_CONFIG.voicePresets.normal.pitch);
    expect(loaded.voicePresets.normal.geminiVoice).toBe("Puck");
    expect(loaded.voicePresets.robot.geminiVoice).toBe("Puck");
    expect(loaded.voicePresets.robot.audioFx?.metallic).toBe(true);
    expect(loaded.voicePresets.helium.audioFx?.pitchShift).toBe(1.76);
    expect(loaded.voicePresets.my_custom_voice).toEqual({ pitch: 1.3, rate: 1.1 });
    expect(loaded.aiVoiceEnabled).toBe(true);
    expect(loaded.voicePitchBoost).toBe(1.0);
    expect(loaded.browserPitchBoost).toBe(1.0);
    expect(loaded.voicePreset).toBe("normal");
    expect(loaded.systemVoice).toEqual({ en: "my-en-voice", pt: "" });

    store.set(
      STORAGE_KEY,
      JSON.stringify({
        voicePreset: "dino",
        aiVoiceEnabled: false,
        voicePitchBoost: 5,
        browserPitchBoost: 0.2,
      })
    );
    expect(loadSettings().voicePreset).toBe("dino");
    expect(loadSettings().aiVoiceEnabled).toBe(false);
    expect(loadSettings().voicePitchBoost).toBe(1.4);
    expect(loadSettings().browserPitchBoost).toBe(0.7);
  });

  it("defaults screenAlwaysOnMinutes to 30 and validates saved values safely", () => {
    const store = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
    });

    expect(DEFAULT_CONFIG.screenAlwaysOnMinutes).toBe(30);
    expect(loadSettings().screenAlwaysOnMinutes).toBe(30);

    store.set(STORAGE_KEY, JSON.stringify({ screenAlwaysOnMinutes: 15 }));
    expect(loadSettings().screenAlwaysOnMinutes).toBe(15);

    store.set(STORAGE_KEY, JSON.stringify({ screenAlwaysOnMinutes: 0 }));
    expect(loadSettings().screenAlwaysOnMinutes).toBe(0);

    store.set(STORAGE_KEY, JSON.stringify({ screenAlwaysOnMinutes: "always" }));
    expect(loadSettings().screenAlwaysOnMinutes).toBe("always");

    store.set(STORAGE_KEY, JSON.stringify({ screenAlwaysOnMinutes: 999 }));
    expect(loadSettings().screenAlwaysOnMinutes).toBe(30);
  });

  it("defaults aiBrainEnabled to true and persists boolean values safely", () => {
    const store = new Map<string, string>();
    vi.stubGlobal("localStorage", {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v);
      },
    });

    expect(DEFAULT_CONFIG.aiBrainEnabled).toBe(true);
    expect(loadSettings().aiBrainEnabled).toBe(true);

    store.set(STORAGE_KEY, JSON.stringify({ aiBrainEnabled: false }));
    expect(loadSettings().aiBrainEnabled).toBe(false);

    store.set(STORAGE_KEY, JSON.stringify({ aiBrainEnabled: "invalid" }));
    expect(loadSettings().aiBrainEnabled).toBe(true);
  });
});
