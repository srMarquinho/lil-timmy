// Bilingual (en-US & pt-BR) Voice Router:
// Coordinates two completely separate voice engines —
//   1. GeminiVoiceEngine (expressive AI character voices + cache + Web Audio FX)
//   2. BrowserVoiceEngine (local speechSynthesis fallback)
// so they never talk over each other and always emit a structured VoiceState.

import type {
  AiVoiceTuning,
  BrowserVoiceTuning,
  FetchSegmentResult,
  Language,
  QueuedAudioSegment,
  RobotSettings,
  VoiceFallbackReason,
  VoicePreset,
  VoiceState,
} from "../types.ts";
import type { VoiceAudioStore, VoiceCacheStats } from "./voiceCache.ts";
import {
  decodePcm16ToFloat32,
  parseSampleRateFromMime,
  wsolaTimeStretch,
} from "./voice/audioFx.ts";
import { BrowserVoiceEngine, scoreBrowserVoice } from "./voice/browserEngine.ts";
import {
  GEMINI_TTS_FALLBACK_MODELS,
  GEMINI_TTS_MODEL,
  GeminiVoiceEngine,
  MEMORY_AUDIO_CACHE_MAX_BYTES,
  MEMORY_AUDIO_CACHE_MAX_ENTRIES,
  TTS_RATE_LIMIT_COOLDOWN_MS,
  buildGeminiInteractionsTtsBody,
  classifyGeminiError,
  type CooldownStore,
} from "./voice/geminiEngine.ts";

export {
  GEMINI_TTS_FALLBACK_MODELS,
  GEMINI_TTS_MODEL,
  MEMORY_AUDIO_CACHE_MAX_BYTES,
  MEMORY_AUDIO_CACHE_MAX_ENTRIES,
  TTS_RATE_LIMIT_COOLDOWN_MS,
  buildGeminiInteractionsTtsBody,
  classifyGeminiError,
  decodePcm16ToFloat32,
  parseSampleRateFromMime,
  scoreBrowserVoice,
  wsolaTimeStretch,
};

export const IDLE_VOICE_STATE: VoiceState = {
  activeEngine: null,
  source: null,
  voiceLabel: "",
  statusText: "",
};

const DEFAULT_AI_STYLE_PROMPT =
  "Speak cheerfully and naturally like a friendly robot buddy";

/** Extracts only the browser speechSynthesis tuning slice from a VoicePreset. */
export function resolveBrowserPresetTuning(preset?: VoicePreset): BrowserVoiceTuning {
  return {
    pitch: preset?.browser?.pitch ?? preset?.pitch ?? 1.0,
    rate: preset?.browser?.rate ?? preset?.rate ?? 1.0,
    volume: preset?.browser?.volume ?? preset?.volume ?? 1.0,
  };
}

/** Extracts only the Gemini AI TTS tuning slice from a VoicePreset. */
export function resolveAiPresetTuning(preset?: VoicePreset): AiVoiceTuning {
  return {
    geminiVoice: preset?.ai?.geminiVoice ?? preset?.geminiVoice ?? "Puck",
    stylePrompt: preset?.ai?.stylePrompt ?? preset?.stylePrompt ?? DEFAULT_AI_STYLE_PROMPT,
    volume: preset?.ai?.volume ?? preset?.volume ?? 1.0,
    audioFx: preset?.ai?.audioFx ?? preset?.audioFx,
  };
}

export function isQuotaExhaustedStatus(status: string): boolean {
  const low = String(status || "").toLowerCase();
  return low.includes("429") || low.includes("cooling down");
}

export function isVoiceQuotaExhausted(state: VoiceState | null | undefined): boolean {
  if (!state) return false;
  if (state.fallbackReason === "quota") return true;
  return typeof state.cooldownEndsAt === "number" && state.cooldownEndsAt > Date.now();
}

export interface VoiceOptions {
  persistentCache?: VoiceAudioStore;
  cooldownMs?: number;
  cooldownStore?: CooldownStore;
  maxMemoryEntries?: number;
  maxMemoryBytes?: number;
  onStateChange?: (state: VoiceState) => void;
}

export class Voice {
  private settings: RobotSettings;
  private onSpeakingChange?: (speaking: boolean) => void;
  private onStatusChange?: (status: string) => void;
  private onStateChange?: (state: VoiceState) => void;
  private geminiEngine: GeminiVoiceEngine;
  private browserEngine: BrowserVoiceEngine;

  public isSpeaking = false;
  public lastStatus = "";
  public voiceState: VoiceState = { ...IDLE_VOICE_STATE };

  private speakToken = 0;
  private streamQueue: QueuedAudioSegment[] = [];
  private streamClosed = true;
  private drainingToken: number | null = null;

  constructor(
    settings: RobotSettings,
    onSpeakingChange?: (speaking: boolean) => void,
    onVoicesChanged?: () => void,
    onStatusChange?: (status: string) => void,
    options?: VoiceOptions
  ) {
    this.settings = settings;
    this.onSpeakingChange = onSpeakingChange;
    this.onStatusChange = onStatusChange;
    this.onStateChange = options?.onStateChange;

    this.geminiEngine = new GeminiVoiceEngine({
      persistentCache: options?.persistentCache,
      cooldownMs: options?.cooldownMs,
      cooldownStore: options?.cooldownStore,
      maxMemoryEntries: options?.maxMemoryEntries,
      maxMemoryBytes: options?.maxMemoryBytes,
    });
    this.browserEngine = new BrowserVoiceEngine(onVoicesChanged);
  }

  get isBusy(): boolean {
    return (
      this.isSpeaking ||
      this.geminiEngine.isPlaying ||
      this.geminiEngine.hasInFlightRequests ||
      this.drainingToken === this.speakToken ||
      this.streamQueue.length > 0 ||
      this.browserEngine.pendingCount > 0
    );
  }

  get isCoolingDown(): boolean {
    return this.geminiEngine.isCoolingDown();
  }

  /** Single source of truth: is Gemini AI Voice enabled and configured with a key? */
  canUseAiVoice(): boolean {
    return this.geminiEngine.canUse(this.settings);
  }

  /** True when AI voice is configured AND not currently in a 429 rate-limit cooldown. */
  isAiVoiceReady(): boolean {
    return this.canUseAiVoice() && !this.geminiEngine.isCoolingDown();
  }

  private _emitVoiceState(next: VoiceState): void {
    this.voiceState = next;
    this.lastStatus = next.statusText;
    this.onStateChange?.(next);
    this.onStatusChange?.(next.statusText);
  }

  updateSettings(settings: RobotSettings): void {
    if (settings.geminiApiKey.trim() !== this.settings.geminiApiKey.trim()) {
      this.geminiEngine.onApiKeyChanged();
    }
    this.settings = settings;
  }

  clearRateLimitCooldown(): void {
    this.geminiEngine.clearCooldown();
    if (this.voiceState.fallbackReason === "quota" || this.voiceState.cooldownEndsAt) {
      this._emitVoiceState({
        ...this.voiceState,
        fallbackReason: undefined,
        fallbackDetail: undefined,
        cooldownEndsAt: undefined,
      });
    }
  }

  async clearAudioCache(): Promise<void> {
    await this.geminiEngine.clearCache();
  }

  async getCacheStats(): Promise<VoiceCacheStats> {
    return await this.geminiEngine.getCacheStats();
  }

  setSystemVoice(lang: Language, voiceURI: string): void {
    this.settings.systemVoice = {
      ...this.settings.systemVoice,
      [lang]: voiceURI,
    };
  }

  getAvailableVoices(lang: Language): SpeechSynthesisVoice[] {
    return this.browserEngine.getAvailableVoices(lang);
  }

  listPresets(): string[] {
    return Object.keys(this.settings.voicePresets);
  }

  setPreset(name: string): boolean {
    const key = String(name || "").toLowerCase().trim();
    if (!this.settings.voicePresets[key]) return false;
    this.settings.voicePreset = key;
    return true;
  }

  warmUpAudio(): void {
    this.geminiEngine.warmUp();
  }

  stop(): void {
    this.speakToken += 1;
    this.streamQueue = [];
    this.streamClosed = true;
    this.geminiEngine.stop();
    this.browserEngine.stop();
    this._setSpeaking(false);
  }

  private _setSpeaking(flag: boolean): void {
    if (this.isSpeaking === flag) return;
    this.isSpeaking = flag;
    this.onSpeakingChange?.(flag);
  }

  private _maybeFinishSpeaking(token: number): void {
    if (token !== this.speakToken) return;
    if (
      this.streamClosed &&
      this.streamQueue.length === 0 &&
      !this.geminiEngine.isPlaying &&
      this.browserEngine.pendingCount === 0
    ) {
      this._setSpeaking(false);
    }
  }

  startStream(_lang: Language = this.settings.language): number {
    this.stop();
    this.streamClosed = false;
    if (this.canUseAiVoice()) {
      this.warmUpAudio();
    }
    return this.speakToken;
  }

  private _ensureSegmentFetch(
    seg: QueuedAudioSegment,
    token: number
  ): Promise<FetchSegmentResult> {
    if (!seg.promise) {
      const preset = this.settings.voicePresets[this.settings.voicePreset];
      const aiTuning = resolveAiPresetTuning(preset);
      seg.promise = this.geminiEngine
        .fetchAudio(
          seg.text,
          seg.lang,
          this.settings,
          aiTuning,
          () => token !== this.speakToken,
          seg.alternatives,
          seg.onFallbackText
        )
        .then(
          (audio) => ({ ok: true as const, audio }),
          (err: unknown) => ({ ok: false as const, err })
        );
    }
    return seg.promise;
  }

  pushStreamSegment(
    text: string,
    lang: Language = this.settings.language,
    token: number = this.speakToken
  ): void {
    const clean = String(text || "").trim();
    if (!clean || token !== this.speakToken) return;

    if (this.canUseAiVoice()) {
      const seg: QueuedAudioSegment = { text: clean, lang };
      this.streamQueue.push(seg);
      if (this.geminiEngine.isPlaying && this.streamQueue.length === 1) {
        this._ensureSegmentFetch(seg, token);
      }
      void this._drainStreamQueue(token);
      return;
    }

    void this._speakBrowserSegment(clean, lang, token, "browser-primary");
  }

  finishStream(token: number = this.speakToken): void {
    if (token !== this.speakToken) return;
    this.streamClosed = true;
    this._maybeFinishSpeaking(token);
  }

  speakReaction(
    lines: readonly string[],
    lang: Language = this.settings.language,
    onChosenLine?: (line: string) => void
  ): string {
    const validLines = lines.map((line) => String(line || "").trim()).filter(Boolean);
    if (validLines.length === 0) return "";

    const chosen = validLines[Math.floor(Math.random() * validLines.length)] ?? validLines[0];
    onChosenLine?.(chosen);

    if (!this.canUseAiVoice()) {
      this.speak(chosen, lang);
      return chosen;
    }

    const token = this.startStream(lang);
    const alternatives = validLines.filter((line) => line !== chosen);
    const seg: QueuedAudioSegment = {
      text: chosen,
      lang,
      alternatives,
      onFallbackText: onChosenLine,
    };
    this.streamQueue.push(seg);
    void this._drainStreamQueue(token);
    this.finishStream(token);
    return chosen;
  }

  /** Explicitly plays a preview line through the Browser engine without changing AI settings. */
  speakBrowserPreview(text: string, lang: Language = this.settings.language): void {
    const clean = String(text || "").trim();
    if (!clean) return;

    this.stop();
    this.streamClosed = true;
    void this._speakBrowserSegment(clean, lang, this.speakToken, "browser-primary");
  }

  speak(text: string, lang: Language = this.settings.language): void {
    const clean = String(text || "").trim();
    if (!clean) return;

    if (this.canUseAiVoice()) {
      const token = this.startStream(lang);
      this.pushStreamSegment(clean, lang, token);
      this.finishStream(token);
      return;
    }

    this.stop();
    this.streamClosed = true;
    void this._speakBrowserSegment(clean, lang, this.speakToken, "browser-primary");
  }

  private async _drainStreamQueue(token: number): Promise<void> {
    if (this.drainingToken === token || token !== this.speakToken) return;
    this.drainingToken = token;

    try {
      while (token === this.speakToken && this.streamQueue.length > 0) {
        const item = this.streamQueue.shift()!;
        const result = await this._ensureSegmentFetch(item, token);
        if (token !== this.speakToken) break;

        if (this.streamQueue.length > 0) {
          this._ensureSegmentFetch(this.streamQueue[0], token);
        }

        if (!result.ok) {
          console.warn("[Voice] Gemini TTS fallback:", result.err);
          const detail = result.err instanceof Error ? result.err.message : String(result.err);
          const reason = classifyGeminiError(result.err);
          await this._speakBrowserSegment(
            item.text,
            item.lang,
            token,
            "browser-fallback",
            reason,
            detail
          );
          continue;
        }

        if (!result.audio) continue;

        const preset = this.settings.voicePresets[this.settings.voicePreset];
        const aiTuning = resolveAiPresetTuning(preset);

        try {
          await this.geminiEngine.play(
            result.audio.rawAudio,
            aiTuning,
            this.settings.voicePitchBoost,
            () => token !== this.speakToken,
            (effectivePitch) => {
              const pitchPct = Math.round(effectivePitch * 100);
              const voiceLabel = `${aiTuning.geminiVoice} · ${pitchPct}%`;
              const source = result.audio?.fromCache ? "ai-cache" : "ai-live";
              const statusText = result.audio?.fromCache
                ? `✨ Gemini AI (${voiceLabel} · cached)`
                : `✨ Gemini AI (${voiceLabel})`;
              this._emitVoiceState({
                activeEngine: "ai",
                source,
                voiceLabel,
                cooldownEndsAt: this.geminiEngine.getCooldownEndsAt(),
                statusText,
              });
              this._setSpeaking(true);
            }
          );
        } catch (err) {
          if (token !== this.speakToken) break;
          console.warn("[Voice] Gemini TTS fallback:", err);
          const detail = err instanceof Error ? err.message : String(err);
          const reason = classifyGeminiError(err);
          await this._speakBrowserSegment(
            item.text,
            item.lang,
            token,
            "browser-fallback",
            reason,
            detail
          );
        }
      }
    } finally {
      if (this.drainingToken === token) {
        this.drainingToken = null;
      }
      this._maybeFinishSpeaking(token);
    }
  }

  private async _speakBrowserSegment(
    clean: string,
    lang: Language,
    expectedToken: number,
    source: "browser-primary" | "browser-fallback",
    fallbackReason?: VoiceFallbackReason,
    fallbackDetail?: string
  ): Promise<void> {
    if (!this.browserEngine.isAvailable() || expectedToken !== this.speakToken) return;

    const preset = this.settings.voicePresets[this.settings.voicePreset];
    const browserTuning = resolveBrowserPresetTuning(preset);

    await this.browserEngine.speak(clean, lang, {
      tuning: browserTuning,
      pitchBoost: this.settings.browserPitchBoost,
      preferredVoiceURI: this.settings.systemVoice?.[lang],
      onBeforeSpeak: (voiceLabel) => {
        if (expectedToken !== this.speakToken) return;
        const statusText =
          source === "browser-fallback" && fallbackDetail
            ? `📱 Browser (${voiceLabel}) — fallback: ${fallbackDetail}`
            : `📱 Browser (${voiceLabel})`;
        this._emitVoiceState({
          activeEngine: "browser",
          source,
          voiceLabel,
          fallbackReason,
          fallbackDetail,
          cooldownEndsAt: this.geminiEngine.getCooldownEndsAt(),
          statusText,
        });
      },
      onStart: () => {
        if (expectedToken !== this.speakToken) return;
        this._setSpeaking(true);
      },
      onEnd: () => {
        this._maybeFinishSpeaking(expectedToken);
      },
    });
  }
}
