import type { Language } from "./common.ts";
import type { FaceStyle } from "./face.ts";
import type { VoicePreset } from "./voice.ts";

export const SCREEN_ALWAYS_ON_OPTIONS = [0, 5, 15, 30, 60, 120, "always"] as const;

/** How long to keep the screen awake after the last interaction (in minutes), 0 for off, or "always" for no limit. */
export type ScreenAlwaysOnOption = (typeof SCREEN_ALWAYS_ON_OPTIONS)[number];

export interface RobotPersonality {
  likes: string[];
  likesPt: string[];
  style: string;
}

export interface RobotSettings {
  robotName: string;
  ownerName: string;
  /** Optional city name (never a street address) used for live weather forecasts. */
  homeCity: string;
  language: Language;
  faceStyle: FaceStyle;
  eyeColor: string;
  bgColor: string;
  blinkIntervalMs: number;
  /** Keep screen awake for this many minutes after the last interaction (default 30), 0 for off, or "always". */
  screenAlwaysOnMinutes: ScreenAlwaysOnOption;
  voicePreset: string;
  systemVoice: Record<Language, string>;
  aiBrainEnabled: boolean;
  aiVoiceEnabled: boolean;
  /** Pitch multiplier for Gemini AI voices: slider 0.75–1.35 (saved values clamped to 0.7–1.4). */
  voicePitchBoost: number;
  /** Separate pitch multiplier for browser fallback voices: slider 0.75–1.35 (saved values clamped to 0.7–1.4). */
  browserPitchBoost: number;
  geminiModel: string;
  geminiApiKey: string;
  personality: RobotPersonality;
  voicePresets: Record<string, VoicePreset>;
}
