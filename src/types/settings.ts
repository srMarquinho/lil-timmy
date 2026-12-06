import type { Language } from "./common.ts";
import type { FaceStyle } from "./face.ts";
import type { VoicePreset } from "./voice.ts";

export interface RobotPersonality {
  likes: string[];
  likesPt: string[];
  style: string;
}

export interface RobotSettings {
  robotName: string;
  ownerName: string;
  language: Language;
  faceStyle: FaceStyle;
  eyeColor: string;
  bgColor: string;
  blinkIntervalMs: number;
  voicePreset: string;
  systemVoice: Record<Language, string>;
  aiVoiceEnabled: boolean;
  /** Pitch multiplier for Gemini AI voices (0.7 to 1.4). */
  voicePitchBoost: number;
  /** Separate pitch multiplier for browser fallback voices (0.7 to 1.4). */
  browserPitchBoost: number;
  geminiModel: string;
  geminiApiKey: string;
  personality: RobotPersonality;
  voicePresets: Record<string, VoicePreset>;
}
