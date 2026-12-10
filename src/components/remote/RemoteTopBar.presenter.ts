// Presenter for the Gaming Remote's top bar (Standby + Close buttons).

import { useRobotStore } from "../../store/useRobotStore.ts";
import { REMOTE_LABELS } from "../../utils/remoteLabels.ts";

export interface RemoteTopBarProps {
  onClose: () => void;
}

export function usePresenter({ onClose }: RemoteTopBarProps) {
  const language = useRobotStore((s) => s.settings.language);
  const onEnterStandby = useRobotStore((s) => s.enterStandby);
  const labels = REMOTE_LABELS[language];

  return {
    standbyLabel: labels.standbyButtonLabel,
    standbyTitle: labels.standbyButtonTitle,
    closeLabel: labels.close,
    onEnterStandby,
    onClose,
  };
}
