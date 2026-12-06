// Bilingual (en-US & pt-BR) voice synthesis:
// 1. Expressive AI character voices via Gemini TTS (when API key + AI Voice are enabled)
// 2. Smart natural-voice browser fallback (avoiding robotic novelty OS voices like Albert!)

import type { Language, RobotSettings, VoiceAudioFx } from "../types.ts";
import { buildGeminiEndpoint } from "./config.ts";
import {
  PersistentVoiceCache,
  type VoiceAudioStore,
  type VoiceCacheStats,
} from "./voiceCache.ts";

export const GEMINI_TTS_MODEL = "gemini-3.8-flash-tts";
export const GEMINI_TTS_FALLBACK_MODELS = [
  "gemini-3.8-flash-lite-tts",
  "gemini-3.1-flash-tts-preview",
  "gemini-2.5-flash-preview-tts",
] as const;
export const TTS_RATE_LIMIT_COOLDOWN_MS = 45_000;
export const MEMORY_AUDIO_CACHE_MAX_ENTRIES = 32;
export const MEMORY_AUDIO_CACHE_MAX_BYTES = 6 * 1024 * 1024;

export function isQuotaExhaustedStatus(status: string): boolean {
  const low = String(status || "").toLowerCase();
  return low.includes("429") || low.includes("cooling down");
}

const TTS_MODEL_SESSION_KEY = "homemade_robot_tts_model_v1";

const ROBOTIC_VOICE_KEYWORDS = [
  "albert",
  "bad news",
  "bahh",
  "bells",
  "boing",
  "bubbles",
  "cellos",
  "eddy",
  "flo",
  "fred",
  "good news",
  "grandma",
  "grandpa",
  "jester",
  "junior",
  "kathy",
  "organ",
  "ralph",
  "reed",
  "rocko",
  "sandy",
  "shelley",
  "superstar",
  "trinoids",
  "whisper",
  "wobble",
  "zarvox",
  "espeak",
];

const PREMIUM_VOICE_KEYWORDS = [
  "natural",
  "neural",
  "enhanced",
  "premium",
  "siri",
  "wavenet",
  "online",
];

const BRIGHT_HUMAN_OS_VOICE_KEYWORDS = [
  "samantha",
  "ava",
  "allison",
  "nicky",
  "karen",
  "tessa",
  "moira",
  "luciana",
  "joana",
  "fernanda",
  "maria",
  "raquel",
  "vitoria",
  "camila",
];

const OTHER_HUMAN_OS_VOICE_KEYWORDS = [
  "alex",
  "daniel",
  "felipe",
  "microsoft",
];

export function scoreBrowserVoice(
  voice: Pick<SpeechSynthesisVoice, "name" | "lang"> & { localService?: boolean },
  lang: Language
): number {
  const name = voice.name.toLowerCase();
  const vLang = voice.lang.toLowerCase();
  const target = lang === "pt" ? "pt-br" : "en-us";
  let score = 0;

  if (ROBOTIC_VOICE_KEYWORDS.some((kw) => name.includes(kw))) {
    score -= 120;
  }
  if (BRIGHT_HUMAN_OS_VOICE_KEYWORDS.some((kw) => name.includes(kw))) {
    score += 80;
  } else if (OTHER_HUMAN_OS_VOICE_KEYWORDS.some((kw) => name.includes(kw))) {
    score += 45;
  }
  if (PREMIUM_VOICE_KEYWORDS.some((kw) => name.includes(kw))) {
    score += 40;
  }
  if (name.includes("google")) {
    score += 25;
  }
  if (voice.localService === true) {
    score += 25;
  } else if (voice.localService === false) {
    // Remote Chrome Google voices often ignore utter.pitch, keeping an adult pitch!
    score -= 20;
  }
  if (vLang === target) {
    score += 20;
  }

  return score;
}

export function parseSampleRateFromMime(mimeType: string): number {
  const match = /rate=(\d+)/i.exec(mimeType || "");
  const parsed = match ? Number(match[1]) : 24000;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 24000;
}

export function decodePcm16ToFloat32(bytes: Uint8Array): Float32Array {
  const sampleCount = Math.floor(bytes.byteLength / 2);
  const out = new Float32Array(sampleCount);
  const view = new DataView(bytes.buffer, bytes.byteOffset, sampleCount * 2);
  for (let i = 0; i < sampleCount; i++) {
    out[i] = view.getInt16(i * 2, true) / 32768;
  }
  return out;
}

export function buildGeminiTtsPrompt(text: string, lang: Language, stylePrompt: string): string {
  const langLabel = lang === "pt" ? "Brazilian Portuguese (português do Brasil)" : "English";
  return [
    "Synthesize expressive cartoon speech exclusively for the transcript below. Do NOT read the audio profile or director's notes aloud.",
    "",
    "# AUDIO PROFILE",
    "Speaker: Expressive animated TV cartoon voice actor fully committing to the character in the director's notes below.",
    `Language: ${langLabel}`,
    "Pacing: Match the character's pacing in the director's notes while keeping every word clear and easy to understand.",
    "Consistency: Stay 100% in this exact character voice, timbre, pitch, pacing, accent, and personality for every single word — keep the exact same voice whether it is a short answer, a question, a joke, or a petting reaction.",
    "",
    "### DIRECTOR'S NOTES",
    stylePrompt,
    "",
    "#### TRANSCRIPT",
    text,
  ].join("\n");
}

export function wsolaTimeStretch(
  input: Float32Array,
  stretchFactor: number,
  sampleRate = 24000
): Float32Array {
  if (
    !Number.isFinite(stretchFactor) ||
    Math.abs(stretchFactor - 1.0) < 0.02 ||
    input.length < 1024
  ) {
    return input;
  }

  const factor = Math.min(2.5, Math.max(0.45, stretchFactor));
  const winLen = Math.max(256, Math.round((sampleRate * 0.03) / 2) * 2);
  if (input.length <= winLen) return input;

  const hopOut = winLen / 2;
  const maxSearch = Math.round(sampleRate * 0.008);
  const maxInStart = input.length - winLen;

  const hann = new Float32Array(winLen);
  for (let i = 0; i < winLen; i++) {
    hann[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / winLen));
  }

  const outLen = Math.max(winLen, Math.round(input.length * factor));
  const output = new Float32Array(outLen);
  const norm = new Float32Array(outLen);

  let prevBestIn = 0;

  for (let outPos = 0; outPos < outLen; outPos += hopOut) {
    let bestIn = 0;
    if (outPos > 0) {
      const targetIn = Math.min(maxInStart, Math.max(0, Math.round(outPos / factor)));
      const refStart = prevBestIn + hopOut;

      if (refStart + hopOut <= input.length) {
        const searchStart = Math.max(0, targetIn - maxSearch);
        const searchEnd = Math.min(maxInStart, targetIn + maxSearch);
        let refEnergy = 0;
        for (let i = 0; i < hopOut; i += 2) {
          const r = input[refStart + i];
          refEnergy += r * r;
        }

        let bestScore = -Infinity;
        bestIn = targetIn;
        for (let cand = searchStart; cand <= searchEnd; cand += 2) {
          let dot = 0;
          let candEnergy = 0;
          for (let i = 0; i < hopOut; i += 2) {
            const r = input[refStart + i];
            const c = input[cand + i];
            dot += r * c;
            candEnergy += c * c;
          }
          const score = dot / (Math.sqrt(refEnergy * candEnergy) + 1e-8);
          if (score > bestScore) {
            bestScore = score;
            bestIn = cand;
          }
        }
      } else {
        bestIn = targetIn;
      }
    }

    const limit = Math.min(winLen, outLen - outPos);
    for (let i = 0; i < limit; i++) {
      const w = hann[i];
      output[outPos + i] += input[bestIn + i] * w;
      norm[outPos + i] += w;
    }
    prevBestIn = bestIn;
  }

  for (let i = 0; i < outLen; i++) {
    if (norm[i] > 1e-4) {
      output[i] /= norm[i];
    }
  }

  return output;
}

function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

interface RawAudio {
  samples: Float32Array;
  sampleRate: number;
}

type FetchSegmentResult =
  | { ok: true; rawAudio: RawAudio | null }
  | { ok: false; err: unknown };

interface QueuedAudioSegment {
  text: string;
  lang: Language;
  alternatives?: string[];
  onFallbackText?: (text: string) => void;
  promise?: Promise<FetchSegmentResult>;
}

export class Voice {
  private settings: RobotSettings;
  private onSpeakingChange?: (speaking: boolean) => void;
  private onVoicesChanged?: () => void;
  private onStatusChange?: (status: string) => void;
  public isSpeaking = false;
  public lastStatus = "";
  private voices: SpeechSynthesisVoice[] = [];
  private audioCtx: AudioContext | null = null;
  private activeSource: AudioBufferSourceNode | null = null;
  private activePlaybackDone: (() => void) | null = null;
  private activeOscillators: OscillatorNode[] = [];
  private abortControllers = new Set<AbortController>();
  private speakToken = 0;
  private resolvedTtsModel: string | null = null;
  private missingTtsModels = new Set<string>();
  private rateLimitedUntil = 0;
  private cooldownMs: number;
  private maxMemoryEntries: number;
  private maxMemoryBytes: number;
  private audioCache = new Map<string, RawAudio>();
  private audioCacheBytes = 0;
  private persistentCache: VoiceAudioStore;
  private streamQueue: QueuedAudioSegment[] = [];
  private streamClosed = true;
  private drainingToken: number | null = null;
  private pendingBrowserUtterances = 0;

  constructor(
    settings: RobotSettings,
    onSpeakingChange?: (speaking: boolean) => void,
    onVoicesChanged?: () => void,
    onStatusChange?: (status: string) => void,
    options?: {
      persistentCache?: VoiceAudioStore;
      cooldownMs?: number;
      maxMemoryEntries?: number;
      maxMemoryBytes?: number;
    }
  ) {
    this.settings = settings;
    this.onSpeakingChange = onSpeakingChange;
    this.onVoicesChanged = onVoicesChanged;
    this.onStatusChange = onStatusChange;
    this.persistentCache = options?.persistentCache ?? new PersistentVoiceCache();
    this.cooldownMs = options?.cooldownMs ?? TTS_RATE_LIMIT_COOLDOWN_MS;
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

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      this._refreshVoices();
      window.speechSynthesis.addEventListener?.("voiceschanged", () => this._refreshVoices());
    }
  }

  private _buildCacheKey(clean: string, lang: Language): string {
    const preset = this.settings.voicePresets[this.settings.voicePreset];
    const voiceName = preset?.geminiVoice || "Puck";
    return `${lang}|${this.settings.voicePreset}|${voiceName}|${clean}`;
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
    lang: Language
  ): { text: string; rawAudio: RawAudio } | null {
    if (!alternatives?.length) return null;
    for (const alt of alternatives) {
      const cleanAlt = String(alt || "").trim();
      if (!cleanAlt) continue;
      const key = this._buildCacheKey(cleanAlt, lang);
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
    lang: Language
  ): Promise<{ text: string; rawAudio: RawAudio } | null> {
    if (!alternatives?.length || !this._canUsePersistentCache()) return null;
    for (const alt of alternatives) {
      const cleanAlt = String(alt || "").trim();
      if (!cleanAlt) continue;
      const key = this._buildCacheKey(cleanAlt, lang);
      const persisted = await this.persistentCache.get(key);
      if (persisted) {
        this._rememberInMemoryCache(key, persisted);
        return { text: cleanAlt, rawAudio: persisted };
      }
    }
    return null;
  }

  get isBusy(): boolean {
    return (
      this.isSpeaking ||
      this.activeSource !== null ||
      this.drainingToken === this.speakToken ||
      this.abortControllers.size > 0 ||
      this.streamQueue.length > 0 ||
      this.pendingBrowserUtterances > 0
    );
  }

  private _setStatus(status: string): void {
    this.lastStatus = status;
    this.onStatusChange?.(status);
  }

  private _refreshVoices(): void {
    this.voices = window.speechSynthesis.getVoices() || [];
    this.onVoicesChanged?.();
  }

  updateSettings(settings: RobotSettings): void {
    if (settings.geminiApiKey.trim() !== this.settings.geminiApiKey.trim()) {
      this.rateLimitedUntil = 0;
      this.missingTtsModels.clear();
    }
    this.settings = settings;
  }

  clearRateLimitCooldown(): void {
    this.rateLimitedUntil = 0;
  }

  async clearAudioCache(): Promise<void> {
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

  setSystemVoice(lang: Language, voiceURI: string): void {
    this.settings.systemVoice = {
      ...this.settings.systemVoice,
      [lang]: voiceURI,
    };
  }

  getAvailableVoices(lang: Language): SpeechSynthesisVoice[] {
    if (typeof window !== "undefined" && "speechSynthesis" in window && !this.voices.length) {
      this.voices = window.speechSynthesis.getVoices() || [];
    }
    const prefix = lang === "pt" ? "pt" : "en";
    return this.voices
      .filter((v) => v.lang.toLowerCase().startsWith(prefix))
      .sort((a, b) => {
        const scoreDiff = scoreBrowserVoice(b, lang) - scoreBrowserVoice(a, lang);
        if (scoreDiff !== 0) return scoreDiff;
        return a.name.localeCompare(b.name);
      });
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

  private _pickVoice(langCode: Language): SpeechSynthesisVoice | null {
    const available = this.getAvailableVoices(langCode);
    const chosenId = this.settings.systemVoice?.[langCode]?.trim();
    if (chosenId) {
      const chosen = available.find((v) => v.voiceURI === chosenId || v.name === chosenId);
      if (chosen) return chosen;
    }
    return available[0] ?? null;
  }

  private _ensureAudioContext(): AudioContext | null {
    if (this.audioCtx) return this.audioCtx;
    if (typeof window === "undefined") return null;
    const win = window as Window &
      typeof globalThis & {
        webkitAudioContext?: typeof AudioContext;
      };
    const Ctor = win.AudioContext ?? win.webkitAudioContext;
    if (!Ctor) return null;
    this.audioCtx = new Ctor();
    return this.audioCtx;
  }

  private _stopOscillators(): void {
    for (const osc of this.activeOscillators) {
      try {
        osc.stop();
      } catch {
        // Ignore if oscillator already stopped.
      }
      try {
        osc.disconnect();
      } catch {
        // Ignore disconnect errors.
      }
    }
    this.activeOscillators = [];
  }

  private _useAiVoice(): boolean {
    return (
      this.settings.aiVoiceEnabled &&
      Boolean(this.settings.geminiApiKey?.trim()) &&
      typeof fetch === "function"
    );
  }

  warmUpAudio(): void {
    const ctx = this._ensureAudioContext();
    if (ctx && ctx.state === "suspended") {
      void ctx.resume().catch(() => {});
    }
  }

  stop(): void {
    this.speakToken += 1;
    for (const controller of this.abortControllers) {
      controller.abort();
    }
    this.abortControllers.clear();
    this.streamQueue = [];
    this.streamClosed = true;
    this.pendingBrowserUtterances = 0;

    if (this.activePlaybackDone) {
      const done = this.activePlaybackDone;
      this.activePlaybackDone = null;
      done();
    }

    this._stopOscillators();
    if (this.activeSource) {
      const src = this.activeSource;
      this.activeSource = null;
      src.onended = null;
      try {
        src.stop();
      } catch {
        // Ignore if source already stopped.
      }
      try {
        src.disconnect();
      } catch {
        // Ignore disconnect errors.
      }
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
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
      !this.activeSource &&
      this.pendingBrowserUtterances === 0
    ) {
      this._setSpeaking(false);
    }
  }

  startStream(_lang: Language = this.settings.language): number {
    this.stop();
    this.streamClosed = false;
    if (this._useAiVoice()) {
      this.warmUpAudio();
    }
    return this.speakToken;
  }

  private _ensureSegmentFetch(
    seg: QueuedAudioSegment,
    token: number
  ): Promise<FetchSegmentResult> {
    if (!seg.promise) {
      seg.promise = this._fetchGeminiAudio(
        seg.text,
        seg.lang,
        token,
        seg.alternatives,
        seg.onFallbackText
      ).then(
        (rawAudio) => ({ ok: true as const, rawAudio }),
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

    if (this._useAiVoice()) {
      const seg: QueuedAudioSegment = { text: clean, lang };
      this.streamQueue.push(seg);
      if (this.activeSource && this.streamQueue.length === 1) {
        this._ensureSegmentFetch(seg, token);
      }
      void this._drainStreamQueue(token);
      return;
    }

    this._speakBrowser(clean, lang, undefined, token);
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

    if (!this._useAiVoice()) {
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

  speak(text: string, lang: Language = this.settings.language): void {
    const clean = String(text || "").trim();
    if (!clean) return;

    if (this._useAiVoice()) {
      const token = this.startStream(lang);
      this.pushStreamSegment(clean, lang, token);
      this.finishStream(token);
      return;
    }

    this.stop();
    this.streamClosed = true;
    this._speakBrowser(clean, lang, undefined, this.speakToken);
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
          const reason = result.err instanceof Error ? result.err.message : String(result.err);
          this._speakBrowser(item.text, item.lang, reason, token);
          continue;
        }

        if (!result.rawAudio) continue;

        try {
          await this._playRawAudioSegment(result.rawAudio, token);
        } catch (err) {
          if (token !== this.speakToken) break;
          console.warn("[Voice] Gemini TTS fallback:", err);
          const reason = err instanceof Error ? err.message : String(err);
          this._speakBrowser(item.text, item.lang, reason, token);
        }
      }
    } finally {
      if (this.drainingToken === token) {
        this.drainingToken = null;
      }
      this._maybeFinishSpeaking(token);
    }
  }

  private async _fetchGeminiAudio(
    clean: string,
    lang: Language,
    token: number,
    alternatives?: string[],
    onFallbackText?: (text: string) => void
  ): Promise<RawAudio | null> {
    const ctx = this._ensureAudioContext();
    if (!ctx) throw new Error("Web Audio unavailable");

    const apiKey = this.settings.geminiApiKey.trim();
    const preset = this.settings.voicePresets[this.settings.voicePreset];
    const voiceName = preset?.geminiVoice || "Puck";
    const stylePrompt =
      preset?.stylePrompt || "Speak cheerfully and naturally like a friendly robot buddy";
    const cacheKey = this._buildCacheKey(clean, lang);

    const cached = this.audioCache.get(cacheKey);
    if (cached) {
      this.audioCache.delete(cacheKey);
      this.audioCache.set(cacheKey, cached);
      return cached;
    }

    if (this._canUsePersistentCache()) {
      const persisted = await this.persistentCache.get(cacheKey);
      if (token !== this.speakToken) return null;
      if (persisted) {
        this._rememberInMemoryCache(cacheKey, persisted);
        return persisted;
      }
    }

    const remainingMs = this.rateLimitedUntil - Date.now();
    if (remainingMs > 0) {
      const cachedAlt =
        this._findInMemoryAlternative(alternatives, lang) ??
        (this._canUsePersistentCache()
          ? await this._findPersistedAlternative(alternatives, lang)
          : null);
      if (token !== this.speakToken) return null;
      if (cachedAlt) {
        onFallbackText?.(cachedAlt.text);
        return cachedAlt.rawAudio;
      }
      throw new Error(`Gemini quota cooling down (${Math.ceil(remainingMs / 1000)}s)`);
    }

    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    if (controller) this.abortControllers.add(controller);

    try {
      const prompt = buildGeminiTtsPrompt(clean, lang, stylePrompt);
      const candidateModels = this.resolvedTtsModel
        ? [
            this.resolvedTtsModel,
            ...GEMINI_TTS_FALLBACK_MODELS.filter((m) => m !== this.resolvedTtsModel),
          ]
        : [GEMINI_TTS_MODEL, ...GEMINI_TTS_FALLBACK_MODELS];
      const filteredModels = candidateModels.filter((m) => !this.missingTtsModels.has(m));
      const modelsToTry = filteredModels.length > 0 ? filteredModels : candidateModels;

      let resp: Response | null = null;
      let lastErr: Error | null = null;
      let saw404 = false;
      let saw429 = false;
      let allAttempted429 = true;
      for (let i = 0; i < modelsToTry.length; i++) {
        const modelId = modelsToTry[i];
        const { url, headers } = buildGeminiEndpoint(modelId, apiKey);
        const attempt = await fetch(url, {
          method: "POST",
          headers,
          signal: controller?.signal,
          body: JSON.stringify({
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: {
              responseModalities: ["AUDIO"],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName },
                },
              },
            },
          }),
        });

        if (token !== this.speakToken) return null;
        if (attempt.ok) {
          allAttempted429 = false;
          this.rateLimitedUntil = 0;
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
          let cachedAlt = this._findInMemoryAlternative(alternatives, lang);
          if (!cachedAlt && this._canUsePersistentCache()) {
            cachedAlt = await this._findPersistedAlternative(alternatives, lang);
            if (token !== this.speakToken) return null;
          }
          if (cachedAlt) {
            onFallbackText?.(cachedAlt.text);
            return cachedAlt.rawAudio;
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
          this.rateLimitedUntil = Date.now() + this.cooldownMs;
        }
        throw lastErr;
      }

      if (!resp) {
        if (saw429 && allAttempted429) {
          this.rateLimitedUntil = Date.now() + this.cooldownMs;
        }
        throw lastErr ?? new Error("Gemini TTS unavailable");
      }

      const payload = (await resp.json()) as {
        candidates?: Array<{
          content?: {
            parts?: Array<{
              inlineData?: { mimeType?: string; data?: string };
              inline_data?: { mime_type?: string; data?: string };
            }>;
          };
        }>;
      };

      const parts = payload.candidates?.[0]?.content?.parts ?? [];
      const audioPart = parts.find((p) => p.inlineData?.data || p.inline_data?.data);
      const rawData = audioPart?.inlineData?.data ?? audioPart?.inline_data?.data;
      const mimeType =
        audioPart?.inlineData?.mimeType ?? audioPart?.inline_data?.mime_type ?? "";
      if (!rawData) throw new Error("No audio data returned by Gemini TTS");

      const bytes = base64ToBytes(rawData);
      const lowMime = mimeType.toLowerCase();
      let rawAudio: RawAudio;
      if (!lowMime || lowMime.includes("l16") || lowMime.includes("pcm")) {
        const sampleRate = parseSampleRateFromMime(mimeType);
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
      return rawAudio;
    } catch (err) {
      if (token !== this.speakToken) return null;
      let cachedAlt = this._findInMemoryAlternative(alternatives, lang);
      if (!cachedAlt && this._canUsePersistentCache()) {
        cachedAlt = await this._findPersistedAlternative(alternatives, lang);
        if (token !== this.speakToken) return null;
      }
      if (cachedAlt) {
        onFallbackText?.(cachedAlt.text);
        return cachedAlt.rawAudio;
      }
      throw err;
    } finally {
      if (controller) this.abortControllers.delete(controller);
    }
  }

  private async _playRawAudioSegment(rawAudio: RawAudio, token: number): Promise<void> {
    const ctx = this._ensureAudioContext();
    if (!ctx) throw new Error("Web Audio unavailable");
    if (ctx.state === "suspended") {
      await ctx.resume();
    }
    if (token !== this.speakToken) return;

    const preset = this.settings.voicePresets[this.settings.voicePreset];
    const voiceName = preset?.geminiVoice || "Puck";
    const boost =
      typeof this.settings.voicePitchBoost === "number" &&
      Number.isFinite(this.settings.voicePitchBoost)
        ? this.settings.voicePitchBoost
        : 1.0;
    const fx = preset?.audioFx;
    const basePitch = fx?.pitchShift ?? fx?.playbackRate ?? 1.0;
    const effectivePitch = Math.min(2.0, Math.max(0.55, basePitch * boost));
    const effectiveSpeed = Math.min(
      1.6,
      Math.max(0.6, fx?.speed ?? (fx?.pitchShift ? 1.0 : effectivePitch))
    );
    const stretchFactor = effectivePitch / effectiveSpeed;
    const stretched = wsolaTimeStretch(rawAudio.samples, stretchFactor, rawAudio.sampleRate);
    const audioBuffer = ctx.createBuffer(1, stretched.length, rawAudio.sampleRate);
    audioBuffer.getChannelData(0).set(stretched);

    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    const gain = ctx.createGain();
    gain.gain.value = preset?.volume ?? 1.0;
    this._connectWithFx(ctx, source, gain, fx, effectivePitch);

    this.activeSource = source;
    this._setStatus(`✨ Gemini AI (${voiceName} · ${Math.round(effectivePitch * 100)}%)`);
    this._setSpeaking(true);

    await new Promise<void>((resolve) => {
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        if (this.activePlaybackDone === finish) {
          this.activePlaybackDone = null;
        }
        if (this.activeSource === source) {
          this.activeSource = null;
          this._stopOscillators();
        }
        resolve();
      };
      this.activePlaybackDone = finish;
      source.onended = finish;
      source.start(0);
    });
  }

  private _connectWithFx(
    ctx: AudioContext,
    source: AudioBufferSourceNode,
    masterGain: GainNode,
    audioFx?: VoiceAudioFx,
    playbackRateOverride?: number
  ): void {
    const boost =
      typeof this.settings.voicePitchBoost === "number" &&
      Number.isFinite(this.settings.voicePitchBoost)
        ? this.settings.voicePitchBoost
        : 1.0;
    const effectiveRate =
      playbackRateOverride ??
      Math.min(2.0, Math.max(0.5, (audioFx?.playbackRate ?? 1.0) * boost));
    if (source.playbackRate) {
      source.playbackRate.value = effectiveRate;
    }

    let stageOut: AudioNode = source;
    if (audioFx?.kidBright !== false && typeof ctx.createBiquadFilter === "function") {
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 160;

      const bright = ctx.createBiquadFilter();
      bright.type = "peaking";
      bright.frequency.value = 3200;
      bright.Q.value = 1.0;
      bright.gain.value = 3.5;

      stageOut.connect(hp);
      hp.connect(bright);
      stageOut = bright;
    }

    if (audioFx?.warmBass && typeof ctx.createBiquadFilter === "function") {
      const bass = ctx.createBiquadFilter();
      bass.type = "lowshelf";
      bass.frequency.value = 220;
      bass.gain.value = 4.5;

      const warmLp = ctx.createBiquadFilter();
      warmLp.type = "lowpass";
      warmLp.frequency.value = 3400;

      stageOut.connect(bass);
      bass.connect(warmLp);
      stageOut = warmLp;
    }

    if (
      audioFx?.metallic &&
      typeof ctx.createBiquadFilter === "function" &&
      typeof ctx.createDelay === "function"
    ) {
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 1400;
      filter.Q.value = 1.1;

      const dryGain = ctx.createGain();
      dryGain.gain.value = 0.55;

      const combDelay = ctx.createDelay(0.1);
      combDelay.delayTime.value = 0.018;
      const combFeedback = ctx.createGain();
      combFeedback.gain.value = 0.38;
      const combWet = ctx.createGain();
      combWet.gain.value = 0.65;

      stageOut.connect(dryGain);
      dryGain.connect(masterGain);

      stageOut.connect(filter);
      filter.connect(combDelay);
      combDelay.connect(combFeedback);
      combFeedback.connect(combDelay);
      combDelay.connect(combWet);
      combWet.connect(masterGain);

      masterGain.connect(ctx.destination);
      return;
    }

    if (
      audioFx?.alienWobble &&
      typeof ctx.createBiquadFilter === "function" &&
      typeof ctx.createOscillator === "function"
    ) {
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 1100;
      filter.Q.value = 2.0;

      const lfo = ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.value = 6;

      const lfoDepth = ctx.createGain();
      lfoDepth.gain.value = 420;
      lfo.connect(lfoDepth);
      lfoDepth.connect(filter.frequency);
      lfo.start();
      this.activeOscillators.push(lfo);

      const dryGain = ctx.createGain();
      dryGain.gain.value = 0.45;
      const wetGain = ctx.createGain();
      wetGain.gain.value = 0.75;

      stageOut.connect(dryGain);
      dryGain.connect(masterGain);

      stageOut.connect(filter);
      filter.connect(wetGain);
      wetGain.connect(masterGain);

      masterGain.connect(ctx.destination);
      return;
    }

    stageOut.connect(masterGain);

    if (audioFx?.echoDelaySec && typeof ctx.createDelay === "function") {
      const delay = ctx.createDelay(1.0);
      delay.delayTime.value = audioFx.echoDelaySec;

      const wetGain = ctx.createGain();
      wetGain.gain.value = audioFx.echoWet ?? 0.3;

      if (audioFx.echoFeedback && audioFx.echoFeedback > 0) {
        const feedback = ctx.createGain();
        feedback.gain.value = audioFx.echoFeedback;
        delay.connect(feedback);
        feedback.connect(delay);
      }

      stageOut.connect(delay);
      delay.connect(wetGain);
      wetGain.connect(masterGain);
    }

    masterGain.connect(ctx.destination);
  }

  private _speakBrowser(
    clean: string,
    lang: Language,
    fallbackReason?: string,
    expectedToken: number = this.speakToken
  ): void {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (expectedToken !== this.speakToken) return;

    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = lang === "pt" ? "pt-BR" : "en-US";

    const voiceObj = this._pickVoice(lang);
    if (voiceObj) utter.voice = voiceObj;

    const preset = this.settings.voicePresets[this.settings.voicePreset];
    const boost =
      typeof this.settings.voicePitchBoost === "number" &&
      Number.isFinite(this.settings.voicePitchBoost)
        ? this.settings.voicePitchBoost
        : 1.0;
    utter.pitch = Math.min(2.0, Math.max(0.1, (preset?.pitch ?? 1.0) * boost));
    utter.rate = preset?.rate ?? 1.0;
    utter.volume = preset?.volume ?? 1.0;

    const voiceLabel = voiceObj?.name ?? (lang === "pt" ? "pt-BR" : "en-US");
    this._setStatus(
      fallbackReason
        ? `📱 Browser (${voiceLabel}) — fallback: ${fallbackReason}`
        : `📱 Browser (${voiceLabel})`
    );

    this.pendingBrowserUtterances += 1;
    const onDone = () => {
      if (expectedToken !== this.speakToken) return;
      this.pendingBrowserUtterances = Math.max(0, this.pendingBrowserUtterances - 1);
      this._maybeFinishSpeaking(expectedToken);
    };

    utter.onstart = () => {
      if (expectedToken !== this.speakToken) return;
      this._setSpeaking(true);
    };
    utter.onend = onDone;
    utter.onerror = onDone;

    window.speechSynthesis.speak(utter);
  }
}
