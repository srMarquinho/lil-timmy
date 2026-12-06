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

export interface VoicePreset {
  pitch: number;
  rate: number;
  volume?: number;
  geminiVoice?: string;
  stylePrompt?: string;
  audioFx?: VoiceAudioFx;
}

export interface RawAudio {
  samples: Float32Array;
  sampleRate: number;
}

export type FetchSegmentResult =
  | { ok: true; rawAudio: RawAudio | null }
  | { ok: false; err: unknown };

export interface QueuedAudioSegment {
  text: string;
  lang: Language;
  alternatives?: string[];
  onFallbackText?: (text: string) => void;
  promise?: Promise<FetchSegmentResult>;
}
