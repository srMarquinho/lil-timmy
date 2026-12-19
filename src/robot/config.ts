// Settings persistence & Gemini endpoint helpers.
// Family keys and face photos are stored ONLY in the robot's localStorage.

import {
  SCREEN_ALWAYS_ON_OPTIONS,
  type FaceStyle,
  type RobotSettings,
  type ScreenAlwaysOnOption,
} from "../types.ts";
import { DEFAULT_CONFIG } from "./defaultConfig.ts";
import { FACE_STYLES } from "./i18n.ts";

export { DEFAULT_CONFIG };

export const STORAGE_KEY = "homemade_robot_settings_v1";

export function normalizeApiKey(apiKey: string): string {
  return String(apiKey || "")
    .trim()
    .replace(/^["']+|["']+$/g, "")
    .trim();
}

export function buildGeminiEndpoint(
  model: string,
  apiKey: string
): { url: string; headers: Record<string, string> } {
  const cleanKey = normalizeApiKey(apiKey);
  return {
    url: `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(cleanKey)}`,
    headers: { "Content-Type": "application/json" },
  };
}

export function buildGeminiStreamEndpoint(
  model: string,
  apiKey: string
): { url: string; headers: Record<string, string> } {
  const cleanKey = normalizeApiKey(apiKey);
  return {
    url: `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse&key=${encodeURIComponent(cleanKey)}`,
    headers: { "Content-Type": "application/json" },
  };
}

export function buildGeminiInteractionsEndpoint(
  apiKey: string
): { url: string; headers: Record<string, string> } {
  const cleanKey = normalizeApiKey(apiKey);
  return {
    url: `https://generativelanguage.googleapis.com/v1beta/interactions?key=${encodeURIComponent(cleanKey)}`,
    headers: { "Content-Type": "application/json" },
  };
}

function getEnvGeminiApiKey(): string {
  const raw = import.meta.env?.VITE_GEMINI_API_KEY;
  return typeof raw === "string" ? normalizeApiKey(raw) : "";
}

export function loadSettings(): RobotSettings {
  const base = structuredClone(DEFAULT_CONFIG);
  const envApiKey = getEnvGeminiApiKey();
  base.geminiApiKey = envApiKey;
  try {
    if (typeof localStorage === "undefined") return base;
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const saved = JSON.parse(raw) as Partial<RobotSettings>;
    const validFaceStyle = FACE_STYLES.includes(saved.faceStyle as FaceStyle)
      ? (saved.faceStyle as FaceStyle)
      : base.faceStyle;
    const validScreenAlwaysOn = SCREEN_ALWAYS_ON_OPTIONS.includes(
      saved.screenAlwaysOnMinutes as ScreenAlwaysOnOption
    )
      ? (saved.screenAlwaysOnMinutes as ScreenAlwaysOnOption)
      : base.screenAlwaysOnMinutes;
    const savedKey = typeof saved.geminiApiKey === "string" ? normalizeApiKey(saved.geminiApiKey) : "";
    const mergedPresets: RobotSettings["voicePresets"] = {};
    if (saved.voicePresets && typeof saved.voicePresets === "object") {
      for (const [key, val] of Object.entries(saved.voicePresets)) {
        if (val && typeof val === "object") {
          mergedPresets[key] = val;
        }
      }
    }
    for (const [key, val] of Object.entries(base.voicePresets)) {
      mergedPresets[key] = val;
    }
    const validVoicePreset =
      typeof saved.voicePreset === "string" && mergedPresets[saved.voicePreset]
        ? saved.voicePreset
        : base.voicePreset;
    const savedSystemVoice = saved.systemVoice;
    const systemVoice = {
      en: typeof savedSystemVoice?.en === "string" ? savedSystemVoice.en : base.systemVoice.en,
      pt: typeof savedSystemVoice?.pt === "string" ? savedSystemVoice.pt : base.systemVoice.pt,
    };
    const aiBrainEnabled =
      typeof saved.aiBrainEnabled === "boolean" ? saved.aiBrainEnabled : base.aiBrainEnabled;
    const aiVoiceEnabled =
      typeof saved.aiVoiceEnabled === "boolean" ? saved.aiVoiceEnabled : base.aiVoiceEnabled;
    const rawBoost = saved.voicePitchBoost;
    const voicePitchBoost =
      typeof rawBoost === "number" && Number.isFinite(rawBoost)
        ? Math.min(1.4, Math.max(0.7, rawBoost))
        : base.voicePitchBoost;
    const rawBrowserBoost = saved.browserPitchBoost;
    const browserPitchBoost =
      typeof rawBrowserBoost === "number" && Number.isFinite(rawBrowserBoost)
        ? Math.min(1.4, Math.max(0.7, rawBrowserBoost))
        : base.browserPitchBoost;
    const robotName =
      typeof saved.robotName === "string" && saved.robotName.trim()
        ? saved.robotName.trim()
        : base.robotName;
    const ownerName =
      typeof saved.ownerName === "string" && saved.ownerName.trim()
        ? saved.ownerName.trim()
        : base.ownerName;
    const homeCity =
      typeof saved.homeCity === "string" ? saved.homeCity.trim().slice(0, 48) : base.homeCity;
    const geminiModel =
      typeof saved.geminiModel === "string" &&
      saved.geminiModel.trim() &&
      saved.geminiModel.trim() !== "gemini-2.5-flash"
        ? saved.geminiModel.trim()
        : base.geminiModel;
    return {
      ...base,
      ...saved,
      robotName,
      ownerName,
      homeCity,
      faceStyle: validFaceStyle,
      screenAlwaysOnMinutes: validScreenAlwaysOn,
      voicePreset: validVoicePreset,
      systemVoice,
      aiBrainEnabled,
      aiVoiceEnabled,
      voicePitchBoost,
      browserPitchBoost,
      geminiModel,
      geminiApiKey: savedKey || envApiKey,
      personality: base.personality,
      voicePresets: mergedPresets,
    };
  } catch {
    return base;
  }
}

export function saveSettings(settings: RobotSettings): void {
  try {
    if (typeof localStorage === "undefined") return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors.
  }
}
