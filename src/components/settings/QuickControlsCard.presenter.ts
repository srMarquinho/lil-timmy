// Presenter for the Quick Controls card: voice badge, mic, BLE, standby & mood/voice trays.

import { useState } from "react";
import {
  EXPRESSIONS,
  EXPRESSION_META,
  STRINGS,
  getVoicePresetMeta,
  pickRandom,
} from "../../robot/i18n.ts";
import { useRobotStore } from "../../store/useRobotStore.ts";
import type { Language, VoiceState } from "../../types.ts";
import { CHAT_BAR_LABELS, SETTINGS_LABELS } from "../../utils/uiLabels.ts";
import {
  formatFallbackReason,
  isAiVoiceActive,
  VOICE_BADGE_LABELS,
  type VoiceStatusKind,
} from "../../utils/voiceDisplay.ts";

export type VoiceBadgeKind = VoiceStatusKind;

export interface VoiceBadgeDisplay {
  kind: VoiceBadgeKind;
  label: string;
  title: string;
}

// Clear ON/OFF label & tooltip so it's obvious when the mic is listening.
export function getMicButtonDisplay(
  isListening: boolean,
  language: Language,
  robotName = "Lil Timmy"
) {
  const strings = STRINGS[language];
  const cleanName = robotName.trim() || "Lil Timmy";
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
  const isPt = language === "pt";
  const badgeLabels = VOICE_BADGE_LABELS[language];

  if (voiceState.source === "browser-fallback") {
    const reason = formatFallbackReason(voiceState.fallbackReason, language);
    const voiceInfo = voiceState.voiceLabel ? ` (${voiceState.voiceLabel})` : "";
    return {
      kind: "fallback",
      label: badgeLabels.fallback,
      title: isPt
        ? `Usando voz do navegador${voiceInfo} — ${reason}.`
        : `Using browser fallback voice${voiceInfo} — ${reason}.`,
    };
  }

  if (voiceState.source === "ai-cache") {
    return {
      kind: "cache",
      label: badgeLabels.cache,
      title: isPt
        ? `Voz Gemini IA salva em cache (${voiceState.voiceLabel}).`
        : `Cached Gemini AI voice (${voiceState.voiceLabel}).`,
    };
  }

  if (voiceState.source === "ai-live" || (voiceState.source === null && aiVoiceConfigured)) {
    const detail = voiceState.voiceLabel ? ` (${voiceState.voiceLabel})` : "";
    return {
      kind: "ai",
      label: badgeLabels.ai,
      title: isPt
        ? `Voz Natural Gemini IA ativa${detail}.`
        : `Gemini AI Natural Voice active${detail}.`,
    };
  }

  const detail = voiceState.voiceLabel ? ` (${voiceState.voiceLabel})` : "";
  return {
    kind: "browser",
    label: badgeLabels.browser,
    title: isPt
      ? `Usando voz do navegador${detail}.`
      : `Using browser voice${detail}.`,
  };
}

export function usePresenter() {
  const settings = useRobotStore((s) => s.settings);
  const expression = useRobotStore((s) => s.expression);
  const voiceState = useRobotStore((s) => s.voiceState);
  const isListening = useRobotStore((s) => s.isListening);
  const bleConnected = useRobotStore((s) => s.bleConnected);

  const onToggleLanguage = useRobotStore((s) => s.toggleLanguage);
  const onToggleMic = useRobotStore((s) => s.toggleMic);
  const onChangeVoice = useRobotStore((s) => s.selectVoice);
  const onSelectExpression = useRobotStore((s) => s.selectExpression);
  const onQuickChip = useRobotStore((s) => s.quickChip);
  const toggleBle = useRobotStore((s) => s.toggleBle);
  const onEnterStandby = useRobotStore((s) => s.enterStandby);

  const [openTray, setOpenTray] = useState<"faces" | "voices" | null>(null);

  const voicePresets = Object.keys(settings.voicePresets);
  const isPt = settings.language === "pt";
  const aiVoiceActive = isAiVoiceActive(settings);
  const labels = SETTINGS_LABELS[settings.language];
  const trayLabels = CHAT_BAR_LABELS[settings.language];
  const strings = STRINGS[settings.language];
  const voiceBadge = getVoiceBadgeDisplay(voiceState, aiVoiceActive, settings.language);
  const mic = getMicButtonDisplay(isListening, settings.language, settings.robotName);

  const handleRandomExpression = () => {
    const others = EXPRESSIONS.filter((e) => e !== expression);
    onSelectExpression(others.length > 0 ? pickRandom(others) : "happy");
  };

  const handleRandomVoice = () => {
    const others = voicePresets.filter((p) => p !== settings.voicePreset);
    onChangeVoice(others.length > 0 ? pickRandom(others) : settings.voicePreset);
  };

  const toggleFacesTray = () => {
    setOpenTray((prev) => (prev === "faces" ? null : "faces"));
  };

  const toggleVoicesTray = () => {
    setOpenTray((prev) => (prev === "voices" ? null : "voices"));
  };

  const expressionItems = EXPRESSIONS.map((exp) => {
    const meta = EXPRESSION_META[exp];
    return {
      key: exp,
      emoji: meta.emoji,
      label: isPt ? meta.pt : meta.en,
      active: expression === exp,
    };
  });

  const voiceItems = voicePresets.map((preset) => {
    const meta = getVoicePresetMeta(preset);
    return {
      key: preset,
      emoji: meta.emoji,
      label: isPt ? meta.pt : meta.en,
      active: settings.voicePreset === preset,
    };
  });

  return {
    openTray,
    voiceBadge,
    languageLabel: settings.language === "pt" ? "PT" : "EN",
    isListening,
    micLabel: mic.label,
    micTitle: mic.title,
    bleConnected,
    bleLabel: bleConnected ? strings.connectedBody : strings.connectBody,
    expressionItems,
    voiceItems,
    quickControlsTitle: labels.quickControlsTitle,
    standbyButtonLabel: labels.standbyButtonLabel,
    standbyButtonTitle: labels.standbyButtonTitle,
    ...trayLabels,
    onToggleLanguage,
    onToggleMic,
    onToggleBle: () => void toggleBle(),
    onEnterStandby,
    onQuickChip,
    onSelectExpression,
    onChangeVoice,
    handleRandomExpression,
    handleRandomVoice,
    toggleFacesTray,
    toggleVoicesTray,
  };
}
