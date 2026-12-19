// Gemini AI TTS voice engine:
// handles prompt building, Gemini model failover, 429 rate-limit cooldown,
// two-tier audio caching (RAM + IndexedDB), and Web Audio playback.

import type {
  AiVoiceTuning,
  GeminiFetchOutput,
  Language,
  RawAudio,
  RobotSettings,
  VoiceFallbackReason,
} from "../../types.ts";
import { buildGeminiInteractionsEndpoint } from "../config.ts";
import { parseGeminiRetryDelayMs } from "../geminiRetry.ts";
import {
  PersistentVoiceCache,
  type VoiceAudioStore,
  type VoiceCacheStats,
} from "../voiceCache.ts";
import {
  AiAudioPlayer,
  base64ToBytes,
  decodePcm16ToFloat32,
  parseSampleRateFromMime,
} from "./audioFx.ts";

export const GEMINI_TTS_MODEL = "gemini-3.8-flash-lite-tts";
export const GEMINI_TTS_FALLBACK_MODELS = ["gemini-3.8-flash-tts"] as const;
export const TTS_RATE_LIMIT_COOLDOWN_MS = 45_000;
export const MEMORY_AUDIO_CACHE_MAX_ENTRIES = 32;
export const MEMORY_AUDIO_CACHE_MAX_BYTES = 6 * 1024 * 1024;

const TTS_MODEL_SESSION_KEY = "homemade_robot_tts_model_v1";
// Bumped whenever the TTS request format changes so stale cached clips are not replayed.
const VOICE_CACHE_KEY_VERSION = "v2";

export interface GeminiInteractionsTtsBody {
  model: string;
  input: Array<{
    type: "user_input";
    content: Array<{
      type: "text";
      text: string;
      annotations?: Array<{
        type: "speech_metadata";
        style: string;
      }>;
    }>;
  }>;
  response_format: {
    type: "audio";
    mime_type: "audio/l16";
    sample_rate: 24000;
  };
  generation_config: {
    speech_config: Array<{ voice: string }>;
  };
}

export function buildGeminiInteractionsTtsBody(
  model: string,
  text: string,
  stylePrompt: string,
  voiceName: string
): GeminiInteractionsTtsBody {
  const cleanStyle = String(stylePrompt || "").trim();
  const textContent: GeminiInteractionsTtsBody["input"][number]["content"][number] = {
    type: "text",
    text,
  };
  if (cleanStyle) {
    textContent.annotations = [{ type: "speech_metadata", style: cleanStyle }];
  }
  return {
    model,
    input: [
      {
        type: "user_input",
        content: [textContent],
      },
    ],
    response_format: {
      type: "audio",
      mime_type: "audio/l16",
      sample_rate: 24000,
    },
    generation_config: {
      speech_config: [{ voice: voiceName }],
    },
  };
}

interface GeminiTtsAudioPayload {
  steps?: Array<{
    type?: string;
    content?: Array<{
      type?: string;
      data?: string;
      mime_type?: string;
      mimeType?: string;
      sample_rate?: number;
      sampleRate?: number;
    }>;
  }>;
}

function extractGeminiTtsAudio(
  payload: GeminiTtsAudioPayload
): { data: string; mimeType: string; sampleRate?: number } | null {
  if (!Array.isArray(payload.steps)) return null;
  let lastAudio: { data: string; mimeType: string; sampleRate?: number } | null = null;
  for (const step of payload.steps) {
    if (step.type && step.type !== "model_output") continue;
    for (const item of step.content ?? []) {
      if (item.type === "audio" && item.data) {
        const sampleRate = item.sample_rate ?? item.sampleRate;
        lastAudio = {
          data: item.data,
          mimeType: item.mime_type ?? item.mimeType ?? "",
          sampleRate:
            typeof sampleRate === "number" && Number.isFinite(sampleRate) && sampleRate > 0
              ? sampleRate
              : undefined,
        };
      }
    }
  }
  return lastAudio;
}

export function classifyGeminiError(err: unknown): VoiceFallbackReason {
  const msg = (err instanceof Error ? err.message : String(err || "")).toLowerCase();
  if (msg.includes("429") || msg.includes("cooling down") || msg.includes("quota")) {
    return "quota";
  }
  if (msg.includes("web audio")) {
    return "audio-unavailable";
  }
  if (
    msg.includes("network") ||
    msg.includes("failed to fetch") ||
    msg.includes("offline") ||
    (typeof navigator !== "undefined" && navigator.onLine === false)
  ) {
    return "offline";
  }
  return "error";
}

export interface CooldownStore {
  get: () => number;
  set: (untilMs: number) => void;
}

export interface GeminiEngineOptions {
  persistentCache?: VoiceAudioStore;
  cooldownMs?: number;
  cooldownStore?: CooldownStore;
  maxMemoryEntries?: number;
  maxMemoryBytes?: number;
}

export class GeminiVoiceEngine {
  private player = new AiAudioPlayer();
  private abortControllers = new Set<AbortController>();
  private resolvedTtsModel: string | null = null;
  private missingTtsModels = new Set<string>();
  private cooldownStore: CooldownStore;
  private cooldownMs: number;
  private maxMemoryEntries: number;
  private maxMemoryBytes: number;
  private audioCache = new Map<string, RawAudio>();
  private audioCacheBytes = 0;
  private persistentCache: VoiceAudioStore;

  constructor(options?: GeminiEngineOptions) {
    this.persistentCache = options?.persistentCache ?? new PersistentVoiceCache();
    this.cooldownMs = options?.cooldownMs ?? TTS_RATE_LIMIT_COOLDOWN_MS;
    if (options?.cooldownStore) {
      this.cooldownStore = options.cooldownStore;
    } else {
      let localUntil = 0;
      this.cooldownStore = {
        get: () => localUntil,
        set: (until) => {
          localUntil = until;
        },
      };
    }
    this.maxMemoryEntries = Math.max(
      1,
      options?.maxMemoryEntries ?? MEMORY_AUDIO_CACHE_MAX_ENTRIES
    );
    this.maxMemoryBytes = Math.max(
      1,
      options?.maxMemoryBytes ?? MEMORY_AUDIO_CACHE_MAX_BYTES
    );

    try {
      if (typeof sessionStorage !== "undefined") {
        sessionStorage.removeItem(TTS_MODEL_SESSION_KEY);
      }
    } catch {
      // Ignore storage access errors.
    }
  }

  get isPlaying(): boolean {
    return this.player.isPlaying;
  }

  get hasInFlightRequests(): boolean {
    return this.abortControllers.size > 0;
  }

  canUse(settings: RobotSettings): boolean {
    return (
      settings.aiVoiceEnabled &&
      Boolean(settings.geminiApiKey?.trim()) &&
      typeof fetch === "function"
    );
  }

  isCoolingDown(): boolean {
    return this.cooldownStore.get() > Date.now();
  }

  getCooldownEndsAt(): number | undefined {
    const until = this.cooldownStore.get();
    return until > Date.now() ? until : undefined;
  }

  clearCooldown(): void {
    this.cooldownStore.set(0);
  }

  onApiKeyChanged(): void {
    this.cooldownStore.set(0);
    this.missingTtsModels.clear();
  }

  warmUp(): void {
    this.player.warmUp();
  }

  stop(): void {
    for (const controller of this.abortControllers) {
      controller.abort();
    }
    this.abortControllers.clear();
    this.player.stop();
  }

  async clearCache(): Promise<void> {
    this.audioCache.clear();
    this.audioCacheBytes = 0;
    await this.persistentCache.clear?.();
  }

  async getCacheStats(): Promise<VoiceCacheStats> {
    if (this._canUsePersistentCache() && this.persistentCache.stats) {
      return await this.persistentCache.stats();
    }
    return {
      count: this.audioCache.size,
      bytes: this.audioCacheBytes,
      maxEntries: this.maxMemoryEntries,
      maxBytes: this.maxMemoryBytes,
    };
  }

  async fetchAudio(
    clean: string,
    lang: Language,
    settings: RobotSettings,
    tuning: AiVoiceTuning,
    isCancelled: () => boolean,
    alternatives?: string[],
    onFallbackText?: (text: string) => void
  ): Promise<GeminiFetchOutput | null> {
    const ctx = this.player.ensureAudioContext();
    if (!ctx) throw new Error("Web Audio unavailable");

    const apiKey = settings.geminiApiKey.trim();
    const voiceName = tuning.geminiVoice;
    const stylePrompt = tuning.stylePrompt;
    const cacheKey = this._buildCacheKey(clean, lang, settings.voicePreset, voiceName);

    const cached = this.audioCache.get(cacheKey);
    if (cached) {
      this.audioCache.delete(cacheKey);
      this.audioCache.set(cacheKey, cached);
      return { rawAudio: cached, fromCache: true };
    }

    if (this._canUsePersistentCache()) {
      const persisted = await this.persistentCache.get(cacheKey);
      if (isCancelled()) return null;
      if (persisted) {
        this._rememberInMemoryCache(cacheKey, persisted);
        return { rawAudio: persisted, fromCache: true };
      }
    }

    const remainingMs = this.cooldownStore.get() - Date.now();
    if (remainingMs > 0) {
      const cachedAlt =
        this._findInMemoryAlternative(alternatives, lang, settings.voicePreset, voiceName) ??
        (this._canUsePersistentCache()
          ? await this._findPersistedAlternative(
              alternatives,
              lang,
              settings.voicePreset,
              voiceName
            )
          : null);
      if (isCancelled()) return null;
      if (cachedAlt) {
        onFallbackText?.(cachedAlt.text);
        return { rawAudio: cachedAlt.rawAudio, fromCache: true };
      }
      throw new Error(`Gemini quota cooling down (${Math.ceil(remainingMs / 1000)}s)`);
    }

    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    if (controller) this.abortControllers.add(controller);

    try {
      const candidateModels = this.resolvedTtsModel
        ? [
            this.resolvedTtsModel,
            ...GEMINI_TTS_FALLBACK_MODELS.filter((m) => m !== this.resolvedTtsModel),
          ]
        : [GEMINI_TTS_MODEL, ...GEMINI_TTS_FALLBACK_MODELS];
      const filteredModels = candidateModels.filter((m) => !this.missingTtsModels.has(m));
      const modelsToTry = filteredModels.length > 0 ? filteredModels : candidateModels;

      const { url, headers } = buildGeminiInteractionsEndpoint(apiKey);
      let resp: Response | null = null;
      let lastErr: Error | null = null;
      let saw404 = false;
      let saw429 = false;
      let allAttempted429 = true;
      let capturedRetryMs = this.cooldownMs;
      for (let i = 0; i < modelsToTry.length; i++) {
        const modelId = modelsToTry[i];
        const attempt = await fetch(url, {
          method: "POST",
          headers,
          signal: controller?.signal,
          body: JSON.stringify(
            buildGeminiInteractionsTtsBody(modelId, clean, stylePrompt, voiceName)
          ),
        });

        if (isCancelled()) return null;
        if (attempt.ok) {
          allAttempted429 = false;
          this.cooldownStore.set(0);
          if (modelId === GEMINI_TTS_MODEL || (saw404 && !saw429)) {
            this.resolvedTtsModel = modelId;
          }
          resp = attempt;
          break;
        }
        if (attempt.status === 404) {
          saw404 = true;
          allAttempted429 = false;
          this.missingTtsModels.add(modelId);
        } else if (attempt.status === 429) {
          saw429 = true;
          const bodyText =
            typeof attempt.text === "function" ? await attempt.text().catch(() => "") : "";
          capturedRetryMs = parseGeminiRetryDelayMs(attempt, bodyText, this.cooldownMs);
          let cachedAlt = this._findInMemoryAlternative(
            alternatives,
            lang,
            settings.voicePreset,
            voiceName
          );
          if (!cachedAlt && this._canUsePersistentCache()) {
            cachedAlt = await this._findPersistedAlternative(
              alternatives,
              lang,
              settings.voicePreset,
              voiceName
            );
            if (isCancelled()) return null;
          }
          if (cachedAlt) {
            onFallbackText?.(cachedAlt.text);
            return { rawAudio: cachedAlt.rawAudio, fromCache: true };
          }
        } else {
          allAttempted429 = false;
        }
        lastErr = new Error(`Gemini TTS HTTP ${attempt.status}`);
        if (
          (attempt.status === 404 || attempt.status === 429) &&
          i < modelsToTry.length - 1
        ) {
          continue;
        }
        if (saw429 && allAttempted429) {
          this.cooldownStore.set(Date.now() + capturedRetryMs);
        }
        throw lastErr;
      }

      if (!resp) {
        if (saw429 && allAttempted429) {
          this.cooldownStore.set(Date.now() + capturedRetryMs);
        }
        throw lastErr ?? new Error("Gemini TTS unavailable");
      }

      const payload = (await resp.json()) as GeminiTtsAudioPayload;
      const extracted = extractGeminiTtsAudio(payload);
      if (!extracted) throw new Error("No audio data returned by Gemini TTS");

      const bytes = base64ToBytes(extracted.data);
      const lowMime = extracted.mimeType.toLowerCase();
      let rawAudio: RawAudio;
      if (!lowMime || lowMime.includes("l16") || lowMime.includes("pcm")) {
        const sampleRate = extracted.sampleRate ?? parseSampleRateFromMime(extracted.mimeType);
        const samples = decodePcm16ToFloat32(bytes);
        rawAudio = { samples, sampleRate };
      } else {
        const decoded = await ctx.decodeAudioData(bytes.buffer.slice(0) as ArrayBuffer);
        rawAudio = {
          samples: new Float32Array(decoded.getChannelData(0)),
          sampleRate: decoded.sampleRate,
        };
      }

      if (!saw429) {
        this._rememberInMemoryCache(cacheKey, rawAudio);
        if (this._canUsePersistentCache()) {
          void this.persistentCache.set(cacheKey, rawAudio).catch(() => {});
        }
      }
      return { rawAudio, fromCache: false };
    } catch (err) {
      if (isCancelled()) return null;
      let cachedAlt = this._findInMemoryAlternative(
        alternatives,
        lang,
        settings.voicePreset,
        voiceName
      );
      if (!cachedAlt && this._canUsePersistentCache()) {
        cachedAlt = await this._findPersistedAlternative(
          alternatives,
          lang,
          settings.voicePreset,
          voiceName
        );
        if (isCancelled()) return null;
      }
      if (cachedAlt) {
        onFallbackText?.(cachedAlt.text);
        return { rawAudio: cachedAlt.rawAudio, fromCache: true };
      }
      throw err;
    } finally {
      if (controller) this.abortControllers.delete(controller);
    }
  }

  async play(
    rawAudio: RawAudio,
    tuning: AiVoiceTuning,
    pitchBoost: number,
    isCancelled: () => boolean,
    onStarted?: (effectivePitch: number) => void
  ): Promise<void> {
    await this.player.play(rawAudio, tuning, pitchBoost, isCancelled, onStarted);
  }

  private _buildCacheKey(
    clean: string,
    lang: Language,
    voicePreset: string,
    voiceName: string
  ): string {
    return `${VOICE_CACHE_KEY_VERSION}|${lang}|${voicePreset}|${voiceName}|${clean}`;
  }

  private _canUsePersistentCache(): boolean {
    return this.persistentCache.isAvailable ? this.persistentCache.isAvailable() : true;
  }

  private _rememberInMemoryCache(cacheKey: string, rawAudio: RawAudio): void {
    const entryBytes = rawAudio.samples.byteLength;
    if (entryBytes > this.maxMemoryBytes) return;

    const existing = this.audioCache.get(cacheKey);
    if (existing) {
      this.audioCacheBytes = Math.max(0, this.audioCacheBytes - existing.samples.byteLength);
      this.audioCache.delete(cacheKey);
    }

    while (
      (this.audioCache.size >= this.maxMemoryEntries ||
        this.audioCacheBytes + entryBytes > this.maxMemoryBytes) &&
      this.audioCache.size > 0
    ) {
      const oldest = this.audioCache.entries().next().value as [string, RawAudio] | undefined;
      if (!oldest) break;
      this.audioCache.delete(oldest[0]);
      this.audioCacheBytes = Math.max(0, this.audioCacheBytes - oldest[1].samples.byteLength);
    }

    this.audioCache.set(cacheKey, rawAudio);
    this.audioCacheBytes += entryBytes;
  }

  private _findInMemoryAlternative(
    alternatives: string[] | undefined,
    lang: Language,
    voicePreset: string,
    voiceName: string
  ): { text: string; rawAudio: RawAudio } | null {
    if (!alternatives?.length) return null;
    for (const alt of alternatives) {
      const cleanAlt = String(alt || "").trim();
      if (!cleanAlt) continue;
      const key = this._buildCacheKey(cleanAlt, lang, voicePreset, voiceName);
      const inMemory = this.audioCache.get(key);
      if (inMemory) {
        this.audioCache.delete(key);
        this.audioCache.set(key, inMemory);
        return { text: cleanAlt, rawAudio: inMemory };
      }
    }
    return null;
  }

  private async _findPersistedAlternative(
    alternatives: string[] | undefined,
    lang: Language,
    voicePreset: string,
    voiceName: string
  ): Promise<{ text: string; rawAudio: RawAudio } | null> {
    if (!alternatives?.length || !this._canUsePersistentCache()) return null;
    for (const alt of alternatives) {
      const cleanAlt = String(alt || "").trim();
      if (!cleanAlt) continue;
      const key = this._buildCacheKey(cleanAlt, lang, voicePreset, voiceName);
      const persisted = await this.persistentCache.get(key);
      if (persisted) {
        this._rememberInMemoryCache(key, persisted);
        return { text: cleanAlt, rawAudio: persisted };
      }
    }
    return null;
  }
}
