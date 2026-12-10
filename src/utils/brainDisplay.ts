// Friendly lookup objects & helpers for AI Brain vs Offline Fallback Brain display.

import type { Language, RobotSettings } from "../types.ts";

export type BrainStatusKind = "ai" | "fallback" | "offline";

export const BRAIN_SECTION_TITLES: Record<
  Language,
  {
    ai: string;
    offlineFallback: string;
    offlineActive: string;
  }
> = {
  en: {
    ai: "AI Brain (Gemini)",
    offlineFallback: "Offline Fallback Brain",
    offlineActive: "Offline Brain (Active)",
  },
  pt: {
    ai: "Cérebro de IA (Gemini)",
    offlineFallback: "Cérebro Reserva Offline",
    offlineActive: "Cérebro Offline (Ativo)",
  },
};

export const BRAIN_STATUS_LABELS: Record<Language, Record<BrainStatusKind, string>> = {
  en: {
    ai: "AI Brain Active",
    fallback: "Fallback (Quota Cooling Down)",
    offline: "Offline Brain Active",
  },
  pt: {
    ai: "Cérebro IA Ativo",
    fallback: "Reserva (Limite Atingido)",
    offline: "Cérebro Offline Ativo",
  },
};

export function isAiBrainActive(
  settings: Pick<RobotSettings, "aiBrainEnabled" | "geminiApiKey">
): boolean {
  return settings.aiBrainEnabled && Boolean(settings.geminiApiKey.trim());
}

export function getBrainStatusDisplay(
  settings: Pick<RobotSettings, "aiBrainEnabled" | "geminiApiKey">,
  brainQuotaExhausted: boolean,
  language: Language
): { kind: BrainStatusKind; label: string } {
  const active = isAiBrainActive(settings);
  let kind: BrainStatusKind = "offline";
  if (active) {
    kind = brainQuotaExhausted ? "fallback" : "ai";
  }
  return {
    kind,
    label: BRAIN_STATUS_LABELS[language][kind],
  };
}
