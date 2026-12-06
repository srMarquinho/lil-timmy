import { STRINGS } from "../robot/i18n.ts";
import { useRobotStore } from "../store/useRobotStore.ts";
import type { Language, VoiceFallbackReason, VoiceState } from "../types.ts";

export type VoiceBadgeKind = "ai" | "cache" | "browser" | "fallback";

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

function formatFallbackReason(reason: VoiceFallbackReason | undefined, isPt: boolean): string {
  switch (reason) {
    case "quota":
      return isPt ? "limite do Gemini atingido" : "Gemini quota cooling down";
    case "offline":
      return isPt ? "sem internet" : "offline";
    case "audio-unavailable":
      return isPt ? "áudio do navegador indisponível" : "Web Audio unavailable";
    default:
      return isPt ? "erro temporário na voz IA" : "temporary AI voice error";
  }
}

export function getVoiceBadgeDisplay(
  voiceState: VoiceState,
  aiVoiceConfigured: boolean,
  language: Language
): VoiceBadgeDisplay {
  const isPt = language === "pt";

  if (voiceState.source === "browser-fallback") {
    const reason = formatFallbackReason(voiceState.fallbackReason, isPt);
    const voiceInfo = voiceState.voiceLabel ? ` (${voiceState.voiceLabel})` : "";
    return {
      kind: "fallback",
      label: isPt ? "Voz Reserva" : "Fallback",
      title: isPt
        ? `Usando voz do navegador${voiceInfo} — ${reason}. Clique para abrir ajustes.`
        : `Using browser fallback voice${voiceInfo} — ${reason}. Click to open settings.`,
    };
  }

  if (voiceState.source === "ai-cache") {
    return {
      kind: "cache",
      label: isPt ? "IA · Cache" : "AI · Cached",
      title: isPt
        ? `Voz Gemini IA salva em cache (${voiceState.voiceLabel}). Clique para abrir ajustes.`
        : `Cached Gemini AI voice (${voiceState.voiceLabel}). Click to open settings.`,
    };
  }

  if (voiceState.source === "ai-live" || (voiceState.source === null && aiVoiceConfigured)) {
    const detail = voiceState.voiceLabel ? ` (${voiceState.voiceLabel})` : "";
    return {
      kind: "ai",
      label: isPt ? "Voz IA" : "AI Voice",
      title: isPt
        ? `Voz Natural Gemini IA ativa${detail}. Clique para abrir ajustes.`
        : `Gemini AI Natural Voice active${detail}. Click to open settings.`,
    };
  }

  const detail = voiceState.voiceLabel ? ` (${voiceState.voiceLabel})` : "";
  return {
    kind: "browser",
    label: isPt ? "Navegador" : "Browser",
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
