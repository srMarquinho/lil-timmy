import { afterEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_CONFIG } from "../config.ts";
import {
  MEMORY_AUDIO_CACHE_MAX_BYTES,
  MEMORY_AUDIO_CACHE_MAX_ENTRIES,
  Voice,
} from "../voice.ts";
import {
  DEFAULT_MAX_CACHE_BYTES,
  DEFAULT_MAX_CACHE_ENTRIES,
  decodeInt16ToFloat32,
  encodeFloat32ToPcm16,
  selectKeysToEvict,
  type CachedPcmAudio,
  type VoiceAudioStore,
} from "../voiceCache.ts";
import { createMockAudioContextClass, makeOkAudioResponse } from "./voiceTestHelpers.ts";

describe("Voice audio caching & LRU eviction", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("roundtrips Float32 PCM audio through Int16 persistence encoding with clamping", () => {
    const input = new Float32Array([-1.5, -1.0, -0.5, 0, 0.5, 1.0, 1.4]);
    const pcm16 = encodeFloat32ToPcm16(input);
    expect(pcm16[0]).toBe(-32768);
    expect(pcm16[1]).toBe(-32768);
    expect(pcm16[3]).toBe(0);
    expect(pcm16[5]).toBe(32767);
    expect(pcm16[6]).toBe(32767);

    const decoded = decodeInt16ToFloat32(pcm16);
    expect(decoded[0]).toBeCloseTo(-1.0, 4);
    expect(decoded[2]).toBeCloseTo(-0.5, 4);
    expect(decoded[3]).toBe(0);
    expect(decoded[4]).toBeCloseTo(0.5, 4);
    expect(decoded[5]).toBeCloseTo(1.0, 3);
  });

  it("replays persistent cached voice clips across Voice instances with zero API calls", async () => {
    const startedSources: number[] = [];
    const MockAudioContext = createMockAudioContextClass({
      onStart: () => startedSources.push(1),
    });

    const fetchMock = vi.fn(async () => makeOkAudioResponse());

    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("window", { AudioContext: MockAudioContext });

    const backing = new Map<string, CachedPcmAudio>();
    const store: VoiceAudioStore = {
      get: async (key) => backing.get(key) ?? null,
      set: async (key, audio) => {
        backing.set(key, audio);
      },
    };

    const settings = structuredClone(DEFAULT_CONFIG);
    settings.geminiApiKey = "test-key";
    settings.aiVoiceEnabled = true;
    settings.voicePreset = "richard";

    const voice1 = new Voice(settings, undefined, undefined, undefined, { persistentCache: store });
    voice1.speak("Snacks!", "en");
    await vi.waitFor(() => expect(startedSources).toHaveLength(1));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(backing.size).toBe(1);

    // Fresh Voice instance (simulating page reload) replays from persistent store with 0 fetches
    const voice2 = new Voice(settings, undefined, undefined, undefined, { persistentCache: store });
    voice2.speak("Snacks!", "en");
    await vi.waitFor(() => expect(startedSources).toHaveLength(2));
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("evicts oldest entries cleanly when count or byte limits are exceeded", () => {
    expect(DEFAULT_MAX_CACHE_ENTRIES).toBe(60);
    expect(DEFAULT_MAX_CACHE_BYTES).toBe(8 * 1024 * 1024);
    expect(MEMORY_AUDIO_CACHE_MAX_ENTRIES).toBe(32);
    expect(MEMORY_AUDIO_CACHE_MAX_BYTES).toBe(6 * 1024 * 1024);

    // Count limit: 4 entries with maxEntries=2 evicts the 2 oldest by updatedAt
    expect(
      selectKeysToEvict(
        [
          { key: "k3", bytes: 100, updatedAt: 300 },
          { key: "k1", bytes: 100, updatedAt: 100 },
          { key: "k4", bytes: 100, updatedAt: 400 },
          { key: "k2", bytes: 100, updatedAt: 200 },
        ],
        2,
        10_000
      )
    ).toEqual(["k1", "k2"]);

    // Byte limit: 3 entries of 400 bytes each with maxBytes=900 evicts oldest until <= 900 bytes
    expect(
      selectKeysToEvict(
        [
          { key: "old", bytes: 400, updatedAt: 10 },
          { key: "mid", bytes: 400, updatedAt: 20 },
          { key: "new", bytes: 400, updatedAt: 30 },
        ],
        10,
        900
      )
    ).toEqual(["old"]);
  });

  it("enforces in-memory LRU byte limits and clears both memory and persistent cache", async () => {
    const startedSources: number[] = [];
    const MockAudioContext = createMockAudioContextClass({
      onStart: () => startedSources.push(1),
    });

    // 4 PCM16 samples = 8 bytes -> Float32Array(4) = 16 bytes in memory
    const fakePcmBase64 = btoa(
      String.fromCharCode(0x00, 0x00, 0x00, 0x40, 0x00, 0x20, 0x00, 0x10)
    );
    const fetchMock = vi.fn(async () => makeOkAudioResponse(fakePcmBase64));

    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("window", { AudioContext: MockAudioContext });

    let persistentCleared = false;
    const persistentStore: VoiceAudioStore = {
      isAvailable: () => false,
      get: async () => null,
      set: async () => {},
      clear: async () => {
        persistentCleared = true;
      },
    };

    const settings = structuredClone(DEFAULT_CONFIG);
    settings.geminiApiKey = "test-key";
    settings.aiVoiceEnabled = true;

    // 32 bytes fits exactly two 16-byte clips
    const voice = new Voice(settings, undefined, undefined, undefined, {
      persistentCache: persistentStore,
      maxMemoryEntries: 10,
      maxMemoryBytes: 32,
    });

    voice.speak("Clip A", "en");
    await vi.waitFor(() => expect(startedSources).toHaveLength(1));
    voice.speak("Clip B", "en");
    await vi.waitFor(() => expect(startedSources).toHaveLength(2));
    expect(fetchMock).toHaveBeenCalledTimes(2);

    // Hit Clip A to refresh its LRU recency ([B, A])
    voice.speak("Clip A", "en");
    await vi.waitFor(() => expect(startedSources).toHaveLength(3));
    expect(fetchMock).toHaveBeenCalledTimes(2);

    // Adding Clip C (16 bytes) exceeds 32 bytes -> evicts Clip B ([A, C])
    voice.speak("Clip C", "en");
    await vi.waitFor(() => expect(startedSources).toHaveLength(4));
    expect(fetchMock).toHaveBeenCalledTimes(3);

    // Clip A is still cached (0 new fetch); Clip B was evicted (triggers 4th fetch)
    voice.speak("Clip A", "en");
    await vi.waitFor(() => expect(startedSources).toHaveLength(5));
    expect(fetchMock).toHaveBeenCalledTimes(3);

    voice.speak("Clip B", "en");
    await vi.waitFor(() => expect(startedSources).toHaveLength(6));
    expect(fetchMock).toHaveBeenCalledTimes(4);

    const statsBeforeClear = await voice.getCacheStats();
    expect(statsBeforeClear).toEqual({ count: 2, bytes: 32, maxEntries: 10, maxBytes: 32 });

    await voice.clearAudioCache();
    expect(persistentCleared).toBe(true);
    expect(await voice.getCacheStats()).toEqual({
      count: 0,
      bytes: 0,
      maxEntries: 10,
      maxBytes: 32,
    });
  });
});
