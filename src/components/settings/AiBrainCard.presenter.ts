// Presenter for the AI Brain (Gemini) card: private API key, AI Brain toggle,
// live status, and quota retry. Disables AI controls when no Gemini API key is set.

import { useRobotStore } from "../../store/useRobotStore.ts";
import {
  BRAIN_SECTION_TITLES,
  getBrainStatusDisplay,
  isAiBrainActive,
} from "../../utils/brainDisplay.ts";
import { SETTINGS_LABELS } from "../../utils/settingsLabels.ts";

export function usePresenter() {
  const language = useRobotStore((s) => s.settings.language);
  const geminiApiKey = useRobotStore((s) => s.settings.geminiApiKey);
  const aiBrainEnabled = useRobotStore((s) => s.settings.aiBrainEnabled);
  const brainQuotaExhausted = useRobotStore((s) => s.brainQuotaExhausted);

  const onUpdateApiKey = useRobotStore((s) => s.updateApiKey);
  const onToggleAiBrain = useRobotStore((s) => s.toggleAiBrain);
  const onRetryAiBrain = useRobotStore((s) => s.retryAiBrain);

  const labels = SETTINGS_LABELS[language].brain;
  const hasApiKey = Boolean(geminiApiKey.trim());
  const aiBrainActive = isAiBrainActive({ aiBrainEnabled, geminiApiKey });
  const brainStatus = getBrainStatusDisplay(
    { aiBrainEnabled, geminiApiKey },
    brainQuotaExhausted,
    language
  );

  return {
    labels,
    sectionTitle: BRAIN_SECTION_TITLES[language].ai,
    geminiApiKey,
    hasApiKey,
    aiBrainEnabled,
    brainStatus,
    aiBrainHint: hasApiKey ? labels.aiHintWithKey : labels.aiHintNoKey,
    showRetryAiBrain: Boolean(aiBrainActive && brainQuotaExhausted),
    onUpdateApiKey,
    onToggleAiBrain,
    onRetryAiBrain,
  };
}
