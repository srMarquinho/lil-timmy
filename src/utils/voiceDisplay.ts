// Friendly lookup objects & helpers for voice status badges, sliders, and mic display.

import { DEFAULT_CONFIG } from "../robot/config.ts";
import { STRINGS } from "../robot/i18n.ts";
import type {
  Language,
  RobotSettings,
  VoiceFallbackReason,
  VoicePlaybackSource,
  VoiceState,
} from "../types.ts";

export type VoiceStatusKind = "ai" | "cache" | "browser" | "fallback";

export interface VoiceBadgeDisplay {
  kind: VoiceStatusKind;
  label: string;
  title: string;
}

export const PITCH_SLIDER = {
  min: 0.75,
  max: 1.35,
  step: 0.05,
} as const;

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

export const VOICE_BADGE_TITLES: Record<
  Language,
  Record<VoiceStatusKind, (detail: string, reason: string) => string>
> = {
  en: {
    fallback: (detail, reason) => `Using browser fallback voice${detail} — ${reason}.`,
    cache: (detail) => `Cached Gemini AI voice${detail}.`,
    ai: (detail) => `Gemini AI Natural Voice active${detail}.`,
    browser: (detail) => `Using browser voice${detail}.`,
  },
  pt: {
    fallback: (detail, reason) => `Usando voz do navegador${detail} — ${reason}.`,
    cache: (detail) => `Voz Gemini IA salva em cache${detail}.`,
    ai: (detail) => `Voz Natural Gemini IA ativa${detail}.`,
    browser: (detail) => `Usando voz do navegador${detail}.`,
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

export function isAiVoiceActive(
  settings: Pick<RobotSettings, "aiVoiceEnabled" | "geminiApiKey">
): boolean {
  return settings.aiVoiceEnabled && Boolean(settings.geminiApiKey.trim());
}

export function formatSystemVoiceOption(voice: { name: string; lang: string }): string {
  return `${voice.name} · ${voice.lang}`;
}

export function formatAutoVoiceOption(
  autoLabel: string,
  defaultVoice?: { name: string } | null
): string {
  const voiceName = defaultVoice?.name.trim();
  return voiceName ? `${autoLabel} (${voiceName})` : autoLabel;
}

// Clear ON/OFF label & tooltip so it's obvious when the mic is listening.
export function getMicButtonDisplay(
  isListening: boolean,
  language: Language,
  robotName = DEFAULT_CONFIG.robotName
) {
  const strings = STRINGS[language];
  const cleanName = robotName.trim() || DEFAULT_CONFIG.robotName;
  return {
    label: isListening ? strings.micOn : strings.micOff,
    title: isListening ? strings.micOnTitle(cleanName) : strings.micOffTitle,
  };
}

export function getVoiceBadgeDisplay(
  voiceState: VoiceState,
  aiVoiceConfigured: boolean,
  language: Language
): VoiceBadgeDisplay {
  let kind: VoiceStatusKind = aiVoiceConfigured ? "ai" : "browser";
  if (voiceState.source !== null) {
    kind = VOICE_STATUS_KIND_BY_SOURCE[voiceState.source];
  }

  const detail = voiceState.voiceLabel ? ` (${voiceState.voiceLabel})` : "";
  const reason =
    kind === "fallback" ? formatFallbackReason(voiceState.fallbackReason, language) : "";

  return {
    kind,
    label: VOICE_BADGE_LABELS[language][kind],
    title: VOICE_BADGE_TITLES[language][kind](detail, reason),
  };
}
