// Friendly lookup objects for showing voice engine status, badges & section titles in the UI.

import type {
  Language,
  RobotSettings,
  VoiceFallbackReason,
  VoicePlaybackSource,
} from "../types.ts";

export type VoiceStatusKind = "ai" | "cache" | "browser" | "fallback";

export const VOICE_SECTION_TITLES: Record<
  Language,
  {
    ai: string;
    browserFallback: string;
    browserActive: string;
  }
> = {
  en: {
    ai: "AI Voice (Gemini)",
    browserFallback: "Browser Fallback Voice",
    browserActive: "Browser Voice (Active)",
  },
  pt: {
    ai: "Voz de IA (Gemini)",
    browserFallback: "Voz Reserva do Navegador",
    browserActive: "Voz do Navegador (Ativa)",
  },
};

export const VOICE_STATUS_KIND_BY_SOURCE: Record<VoicePlaybackSource, VoiceStatusKind> = {
  "browser-fallback": "fallback",
  "ai-cache": "cache",
  "ai-live": "ai",
  "browser-primary": "browser",
};

export const VOICE_BADGE_LABELS: Record<Language, Record<VoiceStatusKind, string>> = {
  en: {
    fallback: "Fallback",
    cache: "AI · Cached",
    ai: "AI Voice",
    browser: "Browser",
  },
  pt: {
    fallback: "Voz Reserva",
    cache: "IA · Cache",
    ai: "Voz IA",
    browser: "Navegador",
  },
};

export const FALLBACK_REASON_LABELS: Record<Language, Record<VoiceFallbackReason, string>> = {
  en: {
    quota: "Gemini quota cooling down",
    offline: "offline",
    "audio-unavailable": "Web Audio unavailable",
    error: "temporary AI voice error",
  },
  pt: {
    quota: "limite do Gemini atingido",
    offline: "sem internet",
    "audio-unavailable": "áudio do navegador indisponível",
    error: "erro temporário na voz IA",
  },
};

export function getVoiceStatusKind(source: VoicePlaybackSource | null): VoiceStatusKind {
  return source ? VOICE_STATUS_KIND_BY_SOURCE[source] : "browser";
}

export function formatFallbackReason(
  reason: VoiceFallbackReason | undefined,
  language: Language
): string {
  return FALLBACK_REASON_LABELS[language][reason ?? "error"];
}

export function isAiVoiceActive(settings: RobotSettings): boolean {
  return settings.aiVoiceEnabled && Boolean(settings.geminiApiKey.trim());
}
