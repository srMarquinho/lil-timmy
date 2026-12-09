// Presenter for the Browser Voice card: system voice picker, pitch slider & preview button.

import { useRobotStore } from "../../store/useRobotStore.ts";
import { SETTINGS_LABELS } from "../../utils/uiLabels.ts";
import { isAiVoiceActive, VOICE_SECTION_TITLES } from "../../utils/voiceDisplay.ts";

export function usePresenter() {
  const settings = useRobotStore((s) => s.settings);
  const availableSystemVoices = useRobotStore((s) => s.availableSystemVoices);

  const onChangeSystemVoice = useRobotStore((s) => s.changeSystemVoice);
  const onChangeBrowserPitchBoost = useRobotStore((s) => s.changeBrowserPitchBoost);
  const onTestBrowserFallbackVoice = useRobotStore((s) => s.testBrowserFallbackVoice);

  const isPt = settings.language === "pt";
  const aiVoiceActive = isAiVoiceActive(settings);
  const browserPitchPercent = Math.round(settings.browserPitchBoost * 100);
  const labels = SETTINGS_LABELS[settings.language];
  const voiceTitles = VOICE_SECTION_TITLES[settings.language];

  return {
    settings,
    availableSystemVoices,
    browserSectionTitle: aiVoiceActive
      ? voiceTitles.browserFallback
      : voiceTitles.browserActive,
    fallbackHint: aiVoiceActive ? labels.fallbackHintActive : labels.fallbackHintPrimary,
    systemVoiceLabel: labels.systemVoiceLabel,
    autoVoiceLabel: labels.autoVoiceLabel,
    browserPitchLabel: isPt
      ? `Tom da Voz do Navegador (${browserPitchPercent}%)`
      : `Browser Voice Pitch (${browserPitchPercent}%)`,
    testBrowserVoiceLabel: labels.testBrowserVoiceLabel,
    singleSystemVoiceHint: labels.singleSystemVoiceHint,
    onChangeSystemVoice,
    onChangeBrowserPitchBoost,
    onTestBrowserFallbackVoice,
  };
}
