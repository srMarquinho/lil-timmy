// Presenter for the AI Brain card (private on-device Gemini API key).

import { useRobotStore } from "../../store/useRobotStore.ts";

export function usePresenter() {
  const geminiApiKey = useRobotStore((s) => s.settings.geminiApiKey);
  const onUpdateApiKey = useRobotStore((s) => s.updateApiKey);

  return {
    geminiApiKey,
    onUpdateApiKey,
  };
}
