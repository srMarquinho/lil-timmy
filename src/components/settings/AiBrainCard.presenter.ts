// Presenter for the AI Brain (Gemini API key) card.

import { useRobotStore } from "../../store/useRobotStore.ts";
import { SETTINGS_LABELS } from "../../utils/settingsLabels.ts";

export function usePresenter() {
  const language = useRobotStore((s) => s.settings.language);
  const geminiApiKey = useRobotStore((s) => s.settings.geminiApiKey);
  const onUpdateApiKey = useRobotStore((s) => s.updateApiKey);

  return {
    labels: SETTINGS_LABELS[language].brain,
    geminiApiKey,
    onUpdateApiKey,
  };
}
