// Presenter for the Gaming Remote's quick action buttons (Dance, Joke, Faces, Voices, Standby, Type).

import { useRobotStore } from "../../store/useRobotStore.ts";
import { REMOTE_LABELS } from "../../utils/remoteLabels.ts";
import type { RemotePickerKind } from "../RemotePickerModal.presenter.ts";

export interface RemoteActionsProps {
  openPicker: RemotePickerKind | null;
  typeOpen: boolean;
  onOpenPicker: (kind: RemotePickerKind) => void;
  onOpenType: () => void;
}

export function usePresenter({
  openPicker,
  typeOpen,
  onOpenPicker,
  onOpenType,
}: RemoteActionsProps) {
  const language = useRobotStore((s) => s.settings.language);
  const onQuickChip = useRobotStore((s) => s.quickChip);
  const onEnterStandby = useRobotStore((s) => s.enterStandby);
  const labels = REMOTE_LABELS[language];

  return {
    danceLabel: labels.dance,
    jokeLabel: labels.joke,
    facesLabel: labels.faces,
    voicesLabel: labels.voices,
    standbyLabel: labels.standbyButtonLabel,
    standbyTitle: labels.standbyButtonTitle,
    typeLabel: labels.typeButtonLabel,
    typeTitle: labels.typeButtonTitle,
    facesOpen: openPicker === "faces",
    voicesOpen: openPicker === "voices",
    typeOpen,
    onDance: () => onQuickChip("dance"),
    onJoke: () => onQuickChip("joke"),
    onOpenFaces: () => onOpenPicker("faces"),
    onOpenVoices: () => onOpenPicker("voices"),
    onEnterStandby,
    onOpenType,
  };
}
