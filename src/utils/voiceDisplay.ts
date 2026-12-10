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

export type VoiceBadgeTone = "ai" | "cache" | "browser" | "fallback" | "quota";

export type VoiceBadgeIconKey =
  | "ai"
  | "cache"
  | "active"
  | "standby"
  | "off"
  | "quota"
  | "offline"
  | "error";

export interface VoiceCardBadgeDisplay {
  tone: VoiceBadgeTone;
  iconKey: VoiceBadgeIconKey;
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
    browser: string;
  }
> = {
  en: {
    ai: "AI Voice (Gemini)",
    browser: "Browser Voice",
  },
  pt: {
    ai: "Voz de IA (Gemini)",
    browser: "Voz do Navegador",
  },
};

export const VOICE_STATUS_KIND_BY_SOURCE: Record<VoicePlaybackSource, VoiceStatusKind> = {
  "browser-fallback": "fallback",
  "ai-cache": "cache",
  "ai-live": "ai",
  "browser-primary": "browser",
};

export const AI_VOICE_PAUSED_BADGES: Record<
  Language,
  Record<VoiceFallbackReason, { tone: VoiceBadgeTone; iconKey: VoiceBadgeIconKey; label: string }>
> = {
  en: {
    quota: { tone: "quota", iconKey: "quota", label: "Paused (Quota)" },
    offline: { tone: "fallback", iconKey: "offline", label: "Offline" },
    "audio-unavailable": { tone: "fallback", iconKey: "error", label: "Audio Unavailable" },
    error: { tone: "fallback", iconKey: "error", label: "Temporary Error" },
  },
  pt: {
    quota: { tone: "quota", iconKey: "quota", label: "Pausada (Limite)" },
    offline: { tone: "fallback", iconKey: "offline", label: "Sem Internet" },
    "audio-unavailable": { tone: "fallback", iconKey: "error", label: "Áudio Indisponível" },
    error: { tone: "fallback", iconKey: "error", label: "Erro Temporário" },
  },
};

export const AI_VOICE_BADGE_COPY: Record<
  Language,
  {
    active: string;
    cached: string;
    off: string;
    activeTitle: (detail: string) => string;
    cachedTitle: (detail: string) => string;
    offTitle: string;
    pausedTitle: (reason: string) => string;
  }
> = {
  en: {
    active: "Active",
    cached: "Cached",
    off: "Off",
    activeTitle: (detail) => `Gemini AI Natural Voice active${detail}.`,
    cachedTitle: (detail) => `Cached Gemini AI voice${detail}.`,
    offTitle: "AI Voice is turned off or has no API key.",
    pausedTitle: (reason) =>
      `AI Voice paused (${reason}) — Browser Voice is speaking instead.`,
  },
  pt: {
    active: "Ativa",
    cached: "Em Cache",
    off: "Desligada",
    activeTitle: (detail) => `Voz Natural Gemini IA ativa${detail}.`,
    cachedTitle: (detail) => `Voz Gemini IA salva em cache${detail}.`,
    offTitle: "A Voz de IA está desativada ou sem chave API.",
    pausedTitle: (reason) =>
      `Voz de IA pausada (${reason}) — a Voz do Navegador está falando por enquanto.`,
  },
};

export const BROWSER_VOICE_BADGE_COPY: Record<
  Language,
  {
    active: string;
    standby: string;
    activePrimaryTitle: (detail: string) => string;
    activeSteppingInTitle: (detail: string, reason: string) => string;
    standbyTitle: string;
  }
> = {
  en: {
    active: "Active",
    standby: "Standby",
    activePrimaryTitle: (detail) => `Using browser voice${detail}.`,
    activeSteppingInTitle: (detail, reason) =>
      `Stepping in with browser voice${detail} — ${reason}.`,
    standbyTitle: "Ready to step in if AI Voice goes offline or hits quota.",
  },
  pt: {
    active: "Ativa",
    standby: "Em Espera",
    activePrimaryTitle: (detail) => `Usando voz do navegador${detail}.`,
    activeSteppingInTitle: (detail, reason) =>
      `Assumindo com a voz do navegador${detail} — ${reason}.`,
    standbyTitle: "Pronta para assumir se a Voz de IA ficar sem internet ou atingir o limite.",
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

export function getAiVoiceBadgeDisplay(
  voiceState: VoiceState,
  aiVoiceConfigured: boolean,
  language: Language
): VoiceCardBadgeDisplay {
  const copy = AI_VOICE_BADGE_COPY[language];
  const detail = voiceState.voiceLabel ? ` (${voiceState.voiceLabel})` : "";

  if (!aiVoiceConfigured) {
    return {
      tone: "browser",
      iconKey: "off",
      label: copy.off,
      title: copy.offTitle,
    };
  }

  if (voiceState.source === "ai-cache") {
    return {
      tone: "cache",
      iconKey: "cache",
      label: copy.cached,
      title: copy.cachedTitle(detail),
    };
  }

  if (voiceState.source === "browser-fallback") {
    const reasonKey = voiceState.fallbackReason ?? "error";
    const paused = AI_VOICE_PAUSED_BADGES[language][reasonKey];
    return {
      tone: paused.tone,
      iconKey: paused.iconKey,
      label: paused.label,
      title: copy.pausedTitle(formatFallbackReason(reasonKey, language)),
    };
  }

  return {
    tone: "ai",
    iconKey: "ai",
    label: copy.active,
    title: copy.activeTitle(detail),
  };
}

export function getBrowserVoiceBadgeDisplay(
  voiceState: VoiceState,
  aiVoiceConfigured: boolean,
  language: Language
): VoiceCardBadgeDisplay {
  const copy = BROWSER_VOICE_BADGE_COPY[language];
  const detail = voiceState.voiceLabel ? ` (${voiceState.voiceLabel})` : "";

  if (!aiVoiceConfigured || voiceState.source === "browser-primary") {
    return {
      tone: "cache",
      iconKey: "active",
      label: copy.active,
      title: copy.activePrimaryTitle(detail),
    };
  }

  if (voiceState.source === "browser-fallback") {
    return {
      tone: "cache",
      iconKey: "active",
      label: copy.active,
      title: copy.activeSteppingInTitle(
        detail,
        formatFallbackReason(voiceState.fallbackReason, language)
      ),
    };
  }

  return {
    tone: "browser",
    iconKey: "standby",
    label: copy.standby,
    title: copy.standbyTitle,
  };
}
