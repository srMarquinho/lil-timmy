// Presenter for the Gaming Remote's top bar (Close button).

import { useRobotStore } from "../../store/useRobotStore.ts";
import { REMOTE_LABELS } from "../../utils/remoteLabels.ts";

export interface RemoteTopBarProps {
  onClose: () => void;
}

export function usePresenter({ onClose }: RemoteTopBarProps) {
  const language = useRobotStore((s) => s.settings.language);
  const labels = REMOTE_LABELS[language];

  return {
    closeLabel: labels.close,
    onClose,
  };
}
