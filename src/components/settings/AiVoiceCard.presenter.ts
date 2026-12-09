// Presenter for the AI Voice (Gemini) card: toggle, pitch boost, status, retry & cache.

import { isQuotaExhaustedStatus, isVoiceQuotaExhausted } from "../../robot/voice.ts";
import { useRobotStore } from "../../store/useRobotStore.ts";
import { SETTINGS_LABELS } from "../../utils/uiLabels.ts";
import {
  getVoiceStatusKind,
  isAiVoiceActive,
  VOICE_SECTION_TITLES,
} from "../../utils/voiceDisplay.ts";

export function usePresenter() {
  const settings = useRobotStore((s) => s.settings);
  const voiceStatus = useRobotStore((s) => s.voiceStatus);
  const voiceState = useRobotStore((s) => s.voiceState);
  const cacheStats = useRobotStore((s) => s.cacheStats);

  const onChangePitchBoost = useRobotStore((s) => s.changePitchBoost);
  const onToggleAiVoice = useRobotStore((s) => s.toggleAiVoice);
  const onRetryAiVoice = useRobotStore((s) => s.retryAiVoice);
  const clearVoiceCache = useRobotStore((s) => s.clearVoiceCache);

  const isPt = settings.language === "pt";
  const hasApiKey = Boolean(settings.geminiApiKey.trim());
  const aiVoiceActive = isAiVoiceActive(settings);
  const aiPitchPercent = Math.round(settings.voicePitchBoost * 100);
  const isQuotaBlocked =
    isVoiceQuotaExhausted(voiceState) || isQuotaExhaustedStatus(voiceStatus);
  const showRetryAiVoice = Boolean(aiVoiceActive && isQuotaBlocked);
  const showCacheSection = Boolean(cacheStats && (aiVoiceActive || cacheStats.count > 0));
  const cacheSummaryText = cacheStats
    ? isPt
      ? `Cache de voz: ${cacheStats.count}/${cacheStats.maxEntries} áudios (${(cacheStats.bytes / (1024 * 1024)).toFixed(2)} / ${(cacheStats.maxBytes / (1024 * 1024)).toFixed(0)} MB)`
      : `Saved voice cache: ${cacheStats.count}/${cacheStats.maxEntries} clips (${(cacheStats.bytes / (1024 * 1024)).toFixed(2)} / ${(cacheStats.maxBytes / (1024 * 1024)).toFixed(0)} MB)`
    : "";

  const labels = SETTINGS_LABELS[settings.language];
  const voiceTitles = VOICE_SECTION_TITLES[settings.language];

  return {
    settings,
    aiVoiceActive,
    voiceStatus,
    voiceStatusKind: getVoiceStatusKind(voiceState.source),
    aiSectionTitle: voiceTitles.ai,
    aiVoiceCheckboxLabel: labels.aiVoiceCheckboxLabel,
    aiVoiceHint: hasApiKey ? labels.aiVoiceHintWithKey : labels.aiVoiceHintNoKey,
    aiPitchLabel: isPt
      ? `Tom da Voz IA (${aiPitchPercent}%)`
      : `AI Voice Pitch (${aiPitchPercent}%)`,
    activeEnginePrefix: labels.activeEnginePrefix,
    showRetryAiVoice,
    retryAiVoiceLabel: labels.retryAiVoiceLabel,
    showCacheSection,
    cacheSummaryText,
    showClearCache: Boolean(cacheStats && cacheStats.count > 0),
    clearCacheLabel: labels.clearCacheLabel,
    onToggleAiVoice,
    onChangePitchBoost,
    onRetryAiVoice,
    onClearVoiceCache: () => void clearVoiceCache(),
  };
}
