// Presenter for the AI Voice (Gemini) card: toggle, pitch boost, live badge, status,
// retry & cache. Disables & greys out AI controls when no Gemini API key is set.

import { isQuotaExhaustedStatus, isVoiceQuotaExhausted } from "../../robot/voice.ts";
import { useRobotStore } from "../../store/useRobotStore.ts";
import { SETTINGS_LABELS } from "../../utils/settingsLabels.ts";
import {
  getAiVoiceBadgeDisplay,
  getVoiceStatusKind,
  isAiVoiceActive,
  PITCH_SLIDER,
  VOICE_SECTION_TITLES,
} from "../../utils/voiceDisplay.ts";

export function usePresenter() {
  const language = useRobotStore((s) => s.settings.language);
  const aiVoiceEnabled = useRobotStore((s) => s.settings.aiVoiceEnabled);
  const geminiApiKey = useRobotStore((s) => s.settings.geminiApiKey);
  const voicePitchBoost = useRobotStore((s) => s.settings.voicePitchBoost);
  const voiceStatus = useRobotStore((s) => s.voiceStatus);
  const voiceState = useRobotStore((s) => s.voiceState);
  const cacheStats = useRobotStore((s) => s.cacheStats);

  const onChangePitchBoost = useRobotStore((s) => s.changePitchBoost);
  const onToggleAiVoice = useRobotStore((s) => s.toggleAiVoice);
  const onRetryAiVoice = useRobotStore((s) => s.retryAiVoice);
  const clearVoiceCache = useRobotStore((s) => s.clearVoiceCache);

  const labels = SETTINGS_LABELS[language].voice;
  const hasApiKey = Boolean(geminiApiKey.trim());
  const aiVoiceActive = isAiVoiceActive({ aiVoiceEnabled, geminiApiKey });
  const voiceBadge = getAiVoiceBadgeDisplay(voiceState, aiVoiceActive, language);
  const aiPitchPercent = Math.round(voicePitchBoost * 100);
  const isQuotaBlocked =
    isVoiceQuotaExhausted(voiceState) || isQuotaExhaustedStatus(voiceStatus);
  const showRetryAiVoice = Boolean(aiVoiceActive && isQuotaBlocked);
  const showCacheSection = Boolean(cacheStats && (aiVoiceActive || cacheStats.count > 0));

  let cacheSummaryText = "";
  if (cacheStats) {
    const usedMb = (cacheStats.bytes / (1024 * 1024)).toFixed(2);
    const maxMb = (cacheStats.maxBytes / (1024 * 1024)).toFixed(0);
    cacheSummaryText = labels.cacheSummary(cacheStats.count, cacheStats.maxEntries, usedMb, maxMb);
  }

  return {
    labels,
    hasApiKey,
    aiVoiceEnabled,
    voicePitchBoost,
    pitchSlider: PITCH_SLIDER,
    aiVoiceActive,
    voiceBadge,
    voiceStatus,
    voiceStatusKind: getVoiceStatusKind(voiceState.source),
    sectionTitle: VOICE_SECTION_TITLES[language].ai,
    aiVoiceHint: hasApiKey ? labels.aiHintWithKey : labels.aiHintNoKey,
    aiPitchLabel: labels.aiPitch(aiPitchPercent),
    showRetryAiVoice,
    showCacheSection,
    cacheSummaryText,
    showClearCache: Boolean(cacheStats && cacheStats.count > 0),
    onToggleAiVoice,
    onChangePitchBoost,
    onRetryAiVoice,
    onClearVoiceCache: () => void clearVoiceCache(),
  };
}
