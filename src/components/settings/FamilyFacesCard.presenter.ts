// Presenter for the Family Faces card (on-device camera preview & face enrolment).

import { useState } from "react";
import { DEFAULT_CONFIG } from "../../robot/config.ts";
import { useRobotStore } from "../../store/useRobotStore.ts";
import { SETTINGS_LABELS } from "../../utils/uiLabels.ts";

export function usePresenter() {
  const language = useRobotStore((s) => s.settings.language);
  const cameraActive = useRobotStore((s) => s.cameraActive);
  const faceProfiles = useRobotStore((s) => s.faceProfiles);

  const attachVideo = useRobotStore((s) => s.attachVideo);
  const toggleCamera = useRobotStore((s) => s.toggleCamera);
  const enrollFace = useRobotStore((s) => s.enrollFace);
  const onDeleteFace = useRobotStore((s) => s.deleteFace);

  const [enrollName, setEnrollName] = useState("");
  const labels = SETTINGS_LABELS[language];

  return {
    cameraActive,
    videoRef: attachVideo,
    faceProfiles,
    enrollName,
    setEnrollName,
    noFacesLabel: labels.noFacesLabel,
    enrollNamePlaceholder: `Name (e.g. ${DEFAULT_CONFIG.ownerName})`,
    onToggleCamera: () => void toggleCamera(),
    onEnrollFace: (name: string) => void enrollFace(name),
    onDeleteFace,
  };
}
