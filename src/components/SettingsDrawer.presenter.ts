import { useState } from "react";
import { FACE_STYLES, FACE_STYLE_LABELS, getVoicePresetMeta } from "../robot/i18n.ts";
import { isQuotaExhaustedStatus, isVoiceQuotaExhausted } from "../robot/voice.ts";
import { useRobotStore } from "../store/useRobotStore.ts";
import { SETTINGS_LABELS } from "../utils/uiLabels.ts";
import { getVoiceStatusKind, VOICE_SECTION_TITLES } from "../utils/voiceDisplay.ts";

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
  const availableSystemVoices = useRobotStore((s) => s.availableSystemVoices);
  const voiceStatus = useRobotStore((s) => s.voiceStatus);
  const voiceState = useRobotStore((s) => s.voiceState);
  const cacheStats = useRobotStore((s) => s.cacheStats);
  const bleConnected = useRobotStore((s) => s.bleConnected);
  const cameraActive = useRobotStore((s) => s.cameraActive);
  const faceProfiles = useRobotStore((s) => s.faceProfiles);

  const attachVideo = useRobotStore((s) => s.attachVideo);
  const closeSettings = useRobotStore((s) => s.closeSettings);
  const updateName = useRobotStore((s) => s.updateName);
  const updateOwnerName = useRobotStore((s) => s.updateOwnerName);
  const onUpdateEyeColor = useRobotStore((s) => s.updateEyeColor);
  const onChangeFaceStyle = useRobotStore((s) => s.changeFaceStyle);
  const onChangeLanguage = useRobotStore((s) => s.changeLanguage);
  const onChangeVoice = useRobotStore((s) => s.selectVoice);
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

  const [enrollName, setEnrollName] = useState("");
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

  return {
    open,
    settings,
    robotNameValue,
    ownerNameValue,
    enrollName,
    setEnrollName,
    aiVoiceActive,
    availableSystemVoices,
    voiceStatus,
    voiceStatusKind,
    bleConnected,
    cameraActive,
    videoRef: attachVideo,
    faceProfiles,
    faceStyleOptions,
    voicePresetOptions,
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
    onClose,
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
  };
}
