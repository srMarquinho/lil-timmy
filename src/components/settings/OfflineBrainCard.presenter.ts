// Presenter for the Built-in Offline Brain card: active/standby badge,
// summary of built-in offline skills, and a Test Offline Brain button.

import { useRobotStore } from "../../store/useRobotStore.ts";
import { isAiBrainActive } from "../../utils/brainDisplay.ts";
import { BRAIN_SECTION_TITLES, OFFLINE_BRAIN_BADGES } from "../../utils/brainLabels.ts";
import { SETTINGS_LABELS } from "../../utils/settingsLabels.ts";

export function usePresenter() {
  const language = useRobotStore((s) => s.settings.language);
  const aiBrainEnabled = useRobotStore((s) => s.settings.aiBrainEnabled);
  const geminiApiKey = useRobotStore((s) => s.settings.geminiApiKey);
  const brainState = useRobotStore((s) => s.brainState);
  const onTestOfflineBrain = useRobotStore((s) => s.testOfflineBrain);

  const labels = SETTINGS_LABELS[language].brain;
  const aiBrainActive = isAiBrainActive({ aiBrainEnabled, geminiApiKey });
  const isOfflineAnswering = !aiBrainActive || brainState.fallbackReason !== null;
  const badge = OFFLINE_BRAIN_BADGES[language][isOfflineAnswering ? "active" : "standby"];

  return {
    labels,
    badge,
    sectionTitle: BRAIN_SECTION_TITLES[language].offline,
    fallbackHint: aiBrainActive ? labels.offlineHintFallback : labels.offlineHintActive,
    onTestOfflineBrain,
  };
}
