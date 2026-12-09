import { useState } from "react";
import { DEFAULT_CONFIG } from "../robot/config.ts";
import {
  EXPRESSIONS,
  EXPRESSION_META,
  FACE_STYLES,
  FACE_STYLE_LABELS,
  STRINGS,
  getVoicePresetMeta,
  pickRandom,
} from "../robot/i18n.ts";
import { isQuotaExhaustedStatus, isVoiceQuotaExhausted } from "../robot/voice.ts";
import { useRobotStore } from "../store/useRobotStore.ts";
import type { Language, VoiceState } from "../types.ts";
import { CHAT_BAR_LABELS, SETTINGS_LABELS } from "../utils/uiLabels.ts";
import {
  formatFallbackReason,
  getVoiceStatusKind,
  VOICE_BADGE_LABELS,
  VOICE_SECTION_TITLES,
  type VoiceStatusKind,
} from "../utils/voiceDisplay.ts";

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

// Pure draft-input helpers so kids can clear the Robot Name / Owner Name box
// or type spaces between words without it snapping back to the default mid-edit.
export function getNameInputValue(draft: string | null, saved: string): string {
  return draft ?? saved;
}

export function applyNameDraftChange(
  nextValue: string,
  saveName: (name: string) => void
): string {
  if (nextValue.trim()) {
    saveName(nextValue);
  }
  return nextValue;
}

export function commitNameDraft(
  draft: string | null,
  saveName: (name: string) => void
): null {
  if (draft !== null) {
    saveName(draft);
  }
  return null;
}

export function usePresenter() {
  const open = useRobotStore((s) => s.drawerOpen);
  const settings = useRobotStore((s) => s.settings);
  const expression = useRobotStore((s) => s.expression);
  const availableSystemVoices = useRobotStore((s) => s.availableSystemVoices);
  const voiceStatus = useRobotStore((s) => s.voiceStatus);
  const voiceState = useRobotStore((s) => s.voiceState);
  const cacheStats = useRobotStore((s) => s.cacheStats);
  const isListening = useRobotStore((s) => s.isListening);
  const bleConnected = useRobotStore((s) => s.bleConnected);
  const cameraActive = useRobotStore((s) => s.cameraActive);
  const faceProfiles = useRobotStore((s) => s.faceProfiles);

  const attachVideo = useRobotStore((s) => s.attachVideo);
  const closeSettings = useRobotStore((s) => s.closeSettings);
  const onToggleLanguage = useRobotStore((s) => s.toggleLanguage);
  const onToggleMic = useRobotStore((s) => s.toggleMic);
  const updateName = useRobotStore((s) => s.updateName);
  const updateOwnerName = useRobotStore((s) => s.updateOwnerName);
  const onUpdateEyeColor = useRobotStore((s) => s.updateEyeColor);
  const onChangeFaceStyle = useRobotStore((s) => s.changeFaceStyle);
  const onChangeLanguage = useRobotStore((s) => s.changeLanguage);
  const onChangeVoice = useRobotStore((s) => s.selectVoice);
  const onSelectExpression = useRobotStore((s) => s.selectExpression);
  const onQuickChip = useRobotStore((s) => s.quickChip);
  const onChangeSystemVoice = useRobotStore((s) => s.changeSystemVoice);
  const onChangePitchBoost = useRobotStore((s) => s.changePitchBoost);
  const onChangeBrowserPitchBoost = useRobotStore((s) => s.changeBrowserPitchBoost);
  const onTestBrowserFallbackVoice = useRobotStore((s) => s.testBrowserFallbackVoice);
  const onToggleAiVoice = useRobotStore((s) => s.toggleAiVoice);
  const onRetryAiVoice = useRobotStore((s) => s.retryAiVoice);
  const clearVoiceCache = useRobotStore((s) => s.clearVoiceCache);
  const onUpdateApiKey = useRobotStore((s) => s.updateApiKey);
  const toggleCamera = useRobotStore((s) => s.toggleCamera);
  const enrollFace = useRobotStore((s) => s.enrollFace);
  const onDeleteFace = useRobotStore((s) => s.deleteFace);
  const toggleBle = useRobotStore((s) => s.toggleBle);
  const onSimEdge = useRobotStore((s) => s.simEdge);
  const onManualMove = useRobotStore((s) => s.manualMove);
  const onEnterStandby = useRobotStore((s) => s.enterStandby);

  const [enrollName, setEnrollName] = useState("");
  const [openTray, setOpenTray] = useState<"faces" | "voices" | null>(null);
  const [robotNameDraft, setRobotNameDraft] = useState<string | null>(null);
  const [ownerNameDraft, setOwnerNameDraft] = useState<string | null>(null);

  const robotNameValue = getNameInputValue(robotNameDraft, settings.robotName);
  const ownerNameValue = getNameInputValue(ownerNameDraft, settings.ownerName);

  const onUpdateName = (nextValue: string) => {
    setRobotNameDraft(applyNameDraftChange(nextValue, updateName));
  };

  const onCommitName = () => {
    if (robotNameDraft !== null) {
      setRobotNameDraft(commitNameDraft(robotNameDraft, updateName));
    }
  };

  const onUpdateOwnerName = (nextValue: string) => {
    setOwnerNameDraft(applyNameDraftChange(nextValue, updateOwnerName));
  };

  const onCommitOwnerName = () => {
    if (ownerNameDraft !== null) {
      setOwnerNameDraft(commitNameDraft(ownerNameDraft, updateOwnerName));
    }
  };

  const onClose = () => {
    onCommitName();
    onCommitOwnerName();
    closeSettings();
  };
  const voicePresets = Object.keys(settings.voicePresets);
  const isPt = settings.language === "pt";
  const hasApiKey = Boolean(settings.geminiApiKey.trim());
  const aiVoiceActive = settings.aiVoiceEnabled && hasApiKey;
  const aiPitchPercent = Math.round(settings.voicePitchBoost * 100);
  const browserPitchPercent = Math.round(settings.browserPitchBoost * 100);

  const faceStyleOptions = FACE_STYLES.map((style) => ({
    value: style,
    label: FACE_STYLE_LABELS[settings.language][style],
  }));

  const voicePresetOptions = voicePresets.map((preset) => {
    const meta = getVoicePresetMeta(preset);
    const label = isPt ? meta.pt : meta.en;
    return {
      value: preset,
      label: `${meta.emoji} ${label}`,
    };
  });

  const isQuotaBlocked =
    isVoiceQuotaExhausted(voiceState) || isQuotaExhaustedStatus(voiceStatus);
  const showRetryAiVoice = Boolean(aiVoiceActive && isQuotaBlocked);
  const showCacheSection = Boolean(cacheStats && (aiVoiceActive || cacheStats.count > 0));
  const cacheSummaryText = cacheStats
    ? isPt
      ? `Cache de voz: ${cacheStats.count}/${cacheStats.maxEntries} áudios (${(cacheStats.bytes / (1024 * 1024)).toFixed(2)} / ${(cacheStats.maxBytes / (1024 * 1024)).toFixed(0)} MB)`
      : `Saved voice cache: ${cacheStats.count}/${cacheStats.maxEntries} clips (${(cacheStats.bytes / (1024 * 1024)).toFixed(2)} / ${(cacheStats.maxBytes / (1024 * 1024)).toFixed(0)} MB)`
    : "";

  const voiceTitles = VOICE_SECTION_TITLES[settings.language];
  const aiSectionTitle = voiceTitles.ai;
  const browserSectionTitle = aiVoiceActive
    ? voiceTitles.browserFallback
    : voiceTitles.browserActive;

  const voiceStatusKind = getVoiceStatusKind(voiceState.source);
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
    open,
    settings,
    openTray,
    robotNameValue,
    ownerNameValue,
    enrollName,
    setEnrollName,
    aiVoiceActive,
    availableSystemVoices,
    voiceStatus,
    voiceStatusKind,
    voiceBadge,
    languageLabel: settings.language === "pt" ? "PT" : "EN",
    isListening,
    micLabel: mic.label,
    micTitle: mic.title,
    bleConnected,
    bleLabel: bleConnected ? strings.connectedBody : strings.connectBody,
    cameraActive,
    videoRef: attachVideo,
    faceProfiles,
    faceStyleOptions,
    voicePresetOptions,
    expressionItems,
    voiceItems,
    quickControlsTitle: labels.quickControlsTitle,
    standbyButtonLabel: labels.standbyButtonLabel,
    standbyButtonTitle: labels.standbyButtonTitle,
    ...trayLabels,
    faceStyleLabel: labels.faceStyleLabel,
    aiSectionTitle,
    browserSectionTitle,
    voicePresetLabel: labels.voicePresetLabel,
    aiPitchLabel: isPt
      ? `Tom da Voz IA (${aiPitchPercent}%)`
      : `AI Voice Pitch (${aiPitchPercent}%)`,
    browserPitchLabel: isPt
      ? `Tom da Voz do Navegador (${browserPitchPercent}%)`
      : `Browser Voice Pitch (${browserPitchPercent}%)`,
    systemVoiceLabel: labels.systemVoiceLabel,
    autoVoiceLabel: labels.autoVoiceLabel,
    fallbackHint: aiVoiceActive ? labels.fallbackHintActive : labels.fallbackHintPrimary,
    testBrowserVoiceLabel: labels.testBrowserVoiceLabel,
    singleSystemVoiceHint: labels.singleSystemVoiceHint,
    aiVoiceCheckboxLabel: labels.aiVoiceCheckboxLabel,
    aiVoiceHint: hasApiKey ? labels.aiVoiceHintWithKey : labels.aiVoiceHintNoKey,
    activeEnginePrefix: labels.activeEnginePrefix,
    showRetryAiVoice,
    retryAiVoiceLabel: labels.retryAiVoiceLabel,
    showCacheSection,
    cacheSummaryText,
    showClearCache: Boolean(cacheStats && cacheStats.count > 0),
    clearCacheLabel: labels.clearCacheLabel,
    noFacesLabel: labels.noFacesLabel,
    enrollNamePlaceholder: `Name (e.g. ${DEFAULT_CONFIG.ownerName})`,
    onClose,
    onToggleLanguage,
    onToggleMic,
    onQuickChip,
    onSelectExpression,
    handleRandomExpression,
    handleRandomVoice,
    toggleFacesTray,
    toggleVoicesTray,
    onUpdateName,
    onCommitName,
    onUpdateOwnerName,
    onCommitOwnerName,
    onUpdateEyeColor,
    onChangeFaceStyle,
    onChangeLanguage,
    onChangeVoice,
    onChangeSystemVoice,
    onChangePitchBoost,
    onChangeBrowserPitchBoost,
    onTestBrowserFallbackVoice,
    onToggleAiVoice,
    onRetryAiVoice,
    onClearVoiceCache: () => void clearVoiceCache(),
    onUpdateApiKey,
    onToggleCamera: () => void toggleCamera(),
    onEnrollFace: (name: string) => void enrollFace(name),
    onDeleteFace,
    onToggleBle: () => void toggleBle(),
    onSimEdge,
    onManualMove,
    onEnterStandby,
  };
}
