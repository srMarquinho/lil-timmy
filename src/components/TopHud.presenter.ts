import { STRINGS } from "../robot/i18n.ts";
import { useRobotStore } from "../store/useRobotStore.ts";
import type { Language, VoiceState } from "../types.ts";
import {
  formatFallbackReason,
  VOICE_BADGE_LABELS,
  type VoiceStatusKind,
} from "../utils/voiceDisplay.ts";

export type VoiceBadgeKind = VoiceStatusKind;

export interface VoiceBadgeDisplay {
  kind: VoiceBadgeKind;
  label: string;
  title: string;
}

// Clear ON/OFF label & tooltip so it's obvious when the mic is listening.
export function getMicButtonDisplay(isListening: boolean, language: Language) {
  const strings = STRINGS[language];
  return {
    label: isListening ? strings.micOn : strings.micOff,
    title: isListening ? strings.micOnTitle : strings.micOffTitle,
  };
}

export function getVoiceBadgeDisplay(
  voiceState: VoiceState,
  aiVoiceConfigured: boolean,
  language: Language
): VoiceBadgeDisplay {
  const isPt = language === "pt";
  const badgeLabels = VOICE_BADGE_LABELS[language];

  if (voiceState.source === "browser-fallback") {
    const reason = formatFallbackReason(voiceState.fallbackReason, language);
    const voiceInfo = voiceState.voiceLabel ? ` (${voiceState.voiceLabel})` : "";
    return {
      kind: "fallback",
      label: badgeLabels.fallback,
      title: isPt
        ? `Usando voz do navegador${voiceInfo} — ${reason}. Clique para abrir ajustes.`
        : `Using browser fallback voice${voiceInfo} — ${reason}. Click to open settings.`,
    };
  }

  if (voiceState.source === "ai-cache") {
    return {
      kind: "cache",
      label: badgeLabels.cache,
      title: isPt
        ? `Voz Gemini IA salva em cache (${voiceState.voiceLabel}). Clique para abrir ajustes.`
        : `Cached Gemini AI voice (${voiceState.voiceLabel}). Click to open settings.`,
    };
  }

  if (voiceState.source === "ai-live" || (voiceState.source === null && aiVoiceConfigured)) {
    const detail = voiceState.voiceLabel ? ` (${voiceState.voiceLabel})` : "";
    return {
      kind: "ai",
      label: badgeLabels.ai,
      title: isPt
        ? `Voz Natural Gemini IA ativa${detail}. Clique para abrir ajustes.`
        : `Gemini AI Natural Voice active${detail}. Click to open settings.`,
    };
  }

  const detail = voiceState.voiceLabel ? ` (${voiceState.voiceLabel})` : "";
  return {
    kind: "browser",
    label: badgeLabels.browser,
    title: isPt
      ? `Usando voz do navegador${detail}. Clique para abrir ajustes.`
      : `Using browser voice${detail}. Click to open settings.`,
  };
}

export function usePresenter() {
  const language = useRobotStore((s) => s.settings.language);
  const aiVoiceEnabled = useRobotStore((s) => s.settings.aiVoiceEnabled);
  const geminiApiKey = useRobotStore((s) => s.settings.geminiApiKey);
  const voiceState = useRobotStore((s) => s.voiceState);
  const bleConnected = useRobotStore((s) => s.bleConnected);
  const isListening = useRobotStore((s) => s.isListening);
  const currentPerson = useRobotStore((s) => s.currentPerson);
  const onToggleLanguage = useRobotStore((s) => s.toggleLanguage);
  const onToggleMic = useRobotStore((s) => s.toggleMic);
  const toggleBle = useRobotStore((s) => s.toggleBle);
  const onOpenSettings = useRobotStore((s) => s.openSettings);

  const strings = STRINGS[language];
  const mic = getMicButtonDisplay(isListening, language);
  const aiVoiceConfigured = aiVoiceEnabled && Boolean(geminiApiKey.trim());
  const voiceBadge = getVoiceBadgeDisplay(voiceState, aiVoiceConfigured, language);

  return {
    currentPerson,
    voiceBadge,
    languageLabel: language === "pt" ? "PT" : "EN",
    isListening,
    micLabel: mic.label,
    micTitle: mic.title,
    bleConnected,
    bleLabel: bleConnected ? strings.connectedBody : strings.connectBody,
    onToggleLanguage,
    onToggleMic,
    onToggleBle: () => void toggleBle(),
    onOpenSettings,
  };
}
