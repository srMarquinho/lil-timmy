// Presenter for the Play tab card: voice status badge, mic, standby & mood/voice trays.

import { useState } from "react";
import {
  EXPRESSIONS,
  EXPRESSION_META,
  getVoicePresetMeta,
  pickRandom,
} from "../../robot/i18n.ts";
import { useRobotStore } from "../../store/useRobotStore.ts";
import { SETTINGS_LABELS } from "../../utils/settingsLabels.ts";
import {
  getMicButtonDisplay,
  getVoiceBadgeDisplay,
  isAiVoiceActive,
} from "../../utils/voiceDisplay.ts";

export function usePresenter() {
  const language = useRobotStore((s) => s.settings.language);
  const robotName = useRobotStore((s) => s.settings.robotName);
  const aiVoiceEnabled = useRobotStore((s) => s.settings.aiVoiceEnabled);
  const geminiApiKey = useRobotStore((s) => s.settings.geminiApiKey);
  const voicePreset = useRobotStore((s) => s.settings.voicePreset);
  const voicePresetsMap = useRobotStore((s) => s.settings.voicePresets);
  const expression = useRobotStore((s) => s.expression);
  const voiceState = useRobotStore((s) => s.voiceState);
  const isListening = useRobotStore((s) => s.isListening);

  const onToggleMic = useRobotStore((s) => s.toggleMic);
  const onChangeVoice = useRobotStore((s) => s.selectVoice);
  const onSelectExpression = useRobotStore((s) => s.selectExpression);
  const onQuickChip = useRobotStore((s) => s.quickChip);
  const onEnterStandby = useRobotStore((s) => s.enterStandby);

  const [openTray, setOpenTray] = useState<"faces" | "voices" | null>(null);

  const voicePresets = Object.keys(voicePresetsMap);
  const aiVoiceActive = isAiVoiceActive({ aiVoiceEnabled, geminiApiKey });
  const labels = SETTINGS_LABELS[language].play;
  const voiceBadge = getVoiceBadgeDisplay(voiceState, aiVoiceActive, language);
  const mic = getMicButtonDisplay(isListening, language, robotName);

  const handleRandomExpression = () => {
    const others = EXPRESSIONS.filter((e) => e !== expression);
    onSelectExpression(others.length > 0 ? pickRandom(others) : "happy");
  };

  const handleRandomVoice = () => {
    const others = voicePresets.filter((p) => p !== voicePreset);
    onChangeVoice(others.length > 0 ? pickRandom(others) : voicePreset);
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
      label: meta[language],
      active: expression === exp,
    };
  });

  const voiceItems = voicePresets.map((preset) => {
    const meta = getVoicePresetMeta(preset);
    return {
      key: preset,
      emoji: meta.emoji,
      label: meta[language],
      active: voicePreset === preset,
    };
  });

  return {
    openTray,
    voiceBadge,
    isListening,
    mic,
    expressionItems,
    voiceItems,
    labels,
    onToggleMic,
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
