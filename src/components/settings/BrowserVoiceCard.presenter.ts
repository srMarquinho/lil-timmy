// Presenter for the Browser Voice card: live voice badge, system voice picker,
// pitch slider & preview button.

import { useRobotStore } from "../../store/useRobotStore.ts";
import { SETTINGS_LABELS } from "../../utils/settingsLabels.ts";
import {
  formatAutoVoiceOption,
  formatSystemVoiceOption,
  getVoiceBadgeDisplay,
  isAiVoiceActive,
  PITCH_SLIDER,
  VOICE_SECTION_TITLES,
} from "../../utils/voiceDisplay.ts";

export function usePresenter() {
  const language = useRobotStore((s) => s.settings.language);
  const aiVoiceEnabled = useRobotStore((s) => s.settings.aiVoiceEnabled);
  const geminiApiKey = useRobotStore((s) => s.settings.geminiApiKey);
  const selectedVoiceURI = useRobotStore((s) => s.settings.systemVoice[s.settings.language] ?? "");
  const browserPitchBoost = useRobotStore((s) => s.settings.browserPitchBoost);
  const availableSystemVoices = useRobotStore((s) => s.availableSystemVoices);
  const voiceState = useRobotStore((s) => s.voiceState);

  const onChangeSystemVoice = useRobotStore((s) => s.changeSystemVoice);
  const onChangeBrowserPitchBoost = useRobotStore((s) => s.changeBrowserPitchBoost);
  const onTestBrowserFallbackVoice = useRobotStore((s) => s.testBrowserFallbackVoice);

  const labels = SETTINGS_LABELS[language].voice;
  const aiVoiceActive = isAiVoiceActive({ aiVoiceEnabled, geminiApiKey });
  const voiceBadge = getVoiceBadgeDisplay(voiceState, aiVoiceActive, language);
  const browserPitchPercent = Math.round(browserPitchBoost * 100);
  const voiceTitles = VOICE_SECTION_TITLES[language];

  const autoVoiceOptionLabel = formatAutoVoiceOption(labels.autoVoice, availableSystemVoices[0]);
  const systemVoiceOptions = availableSystemVoices.map((v) => ({
    value: v.voiceURI,
    label: formatSystemVoiceOption(v),
  }));

  return {
    labels,
    voiceBadge,
    selectedVoiceURI,
    browserPitchBoost,
    pitchSlider: PITCH_SLIDER,
    autoVoiceOptionLabel,
    systemVoiceOptions,
    showSingleVoiceHint: availableSystemVoices.length <= 1,
    sectionTitle: aiVoiceActive ? voiceTitles.browserFallback : voiceTitles.browserActive,
    fallbackHint: aiVoiceActive ? labels.fallbackHintActive : labels.fallbackHintPrimary,
    browserPitchLabel: labels.browserPitch(browserPitchPercent),
    onChangeSystemVoice,
    onChangeBrowserPitchBoost,
    onTestBrowserFallbackVoice,
  };
}
