import type { Language } from "./common.ts";

export interface VoiceAudioFx {
  pitchShift?: number;
  speed?: number;
  playbackRate?: number;
  echoDelaySec?: number;
  echoFeedback?: number;
  echoWet?: number;
  metallic?: boolean;
  alienWobble?: boolean;
  kidBright?: boolean;
  warmBass?: boolean;
}

/** Browser speechSynthesis tuning slice for a voice preset. */
export interface BrowserVoiceTuning {
  pitch: number;
  rate: number;
  volume?: number;
}

/** Gemini AI TTS tuning slice for a voice preset. */
export interface AiVoiceTuning {
  geminiVoice: string;
  stylePrompt: string;
  volume?: number;
  audioFx?: VoiceAudioFx;
}

export interface VoicePreset {
  pitch: number;
  rate: number;
  volume?: number;
  geminiVoice?: string;
  stylePrompt?: string;
  audioFx?: VoiceAudioFx;
  /** Optional explicit overrides for separated browser/AI preset tuning. */
  browser?: Partial<BrowserVoiceTuning>;
  ai?: Partial<AiVoiceTuning>;
}

export interface RawAudio {
  samples: Float32Array;
  sampleRate: number;
}

export interface GeminiFetchOutput {
  rawAudio: RawAudio;
  fromCache: boolean;
}

export type FetchSegmentResult =
  | { ok: true; audio: GeminiFetchOutput | null }
  | { ok: false; err: unknown };

export interface QueuedAudioSegment {
  text: string;
  lang: Language;
  alternatives?: string[];
  onFallbackText?: (text: string) => void;
  promise?: Promise<FetchSegmentResult>;
}

export type VoiceEngineKind = "ai" | "browser";

export type VoicePlaybackSource =
  | "ai-live"
  | "ai-cache"
  | "browser-primary"
  | "browser-fallback";

export type VoiceFallbackReason =
  | "quota"
  | "offline"
  | "audio-unavailable"
  | "error";

export interface VoiceState {
  activeEngine: VoiceEngineKind | null;
  source: VoicePlaybackSource | null;
  voiceLabel: string;
  fallbackReason?: VoiceFallbackReason;
  fallbackDetail?: string;
  cooldownEndsAt?: number;
  statusText: string;
}
