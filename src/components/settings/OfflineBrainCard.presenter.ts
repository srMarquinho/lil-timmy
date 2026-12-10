// Presenter for the Offline Fallback Brain card: active/fallback status,
// summary of built-in offline skills, and a Test Offline Brain button.

import { useRobotStore } from "../../store/useRobotStore.ts";
import { isAiBrainActive } from "../../utils/brainDisplay.ts";
import { BRAIN_SECTION_TITLES } from "../../utils/brainLabels.ts";
import { SETTINGS_LABELS } from "../../utils/settingsLabels.ts";

export function usePresenter() {
  const language = useRobotStore((s) => s.settings.language);
  const aiBrainEnabled = useRobotStore((s) => s.settings.aiBrainEnabled);
  const geminiApiKey = useRobotStore((s) => s.settings.geminiApiKey);
  const onTestOfflineBrain = useRobotStore((s) => s.testOfflineBrain);

  const labels = SETTINGS_LABELS[language].brain;
  const aiBrainActive = isAiBrainActive({ aiBrainEnabled, geminiApiKey });
  const titles = BRAIN_SECTION_TITLES[language];

  return {
    labels,
    sectionTitle: aiBrainActive ? titles.offlineFallback : titles.offlineActive,
    fallbackHint: aiBrainActive ? labels.offlineHintFallback : labels.offlineHintActive,
    onTestOfflineBrain,
  };
}
