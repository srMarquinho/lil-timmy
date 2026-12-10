import { useRobotStore } from "../store/useRobotStore.ts";
import { REMOTE_LABELS } from "../utils/remoteLabels.ts";
import { SETTINGS_LABELS } from "../utils/settingsLabels.ts";

export function usePresenter() {
  const currentPerson = useRobotStore((s) => s.currentPerson);
  const remoteOpen = useRobotStore((s) => s.remoteOpen);
  const language = useRobotStore((s) => s.settings.language);
  const onOpenRemote = useRobotStore((s) => s.openRemote);
  const onOpenSettings = useRobotStore((s) => s.openSettings);

  return {
    currentPerson,
    remoteOpen,
    remoteLabel: REMOTE_LABELS[language].openButton,
    settingsLabel: SETTINGS_LABELS[language].sheet.title,
    onOpenRemote,
    onOpenSettings,
  };
}
