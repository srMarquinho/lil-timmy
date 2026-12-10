// Presenter for the Family Faces card (on-device camera preview & face enrolment).

import { useState } from "react";
import { DEFAULT_CONFIG } from "../../robot/config.ts";
import { useRobotStore } from "../../store/useRobotStore.ts";
import { SETTINGS_LABELS } from "../../utils/settingsLabels.ts";

export function usePresenter() {
  const language = useRobotStore((s) => s.settings.language);
  const cameraActive = useRobotStore((s) => s.cameraActive);
  const faceProfiles = useRobotStore((s) => s.faceProfiles);

  const attachVideo = useRobotStore((s) => s.attachVideo);
  const toggleCamera = useRobotStore((s) => s.toggleCamera);
  const enrollFace = useRobotStore((s) => s.enrollFace);
  const onDeleteFace = useRobotStore((s) => s.deleteFace);

  const [enrollName, setEnrollName] = useState("");
  const labels = SETTINGS_LABELS[language].faces;

  const faceItems = faceProfiles.map((p) => ({
    name: p.name,
    count: p.count,
    deleteLabel: labels.deleteFace(p.name),
  }));

  return {
    labels,
    cameraActive,
    cameraButtonLabel: cameraActive ? labels.stopCamera : labels.startCamera,
    videoRef: attachVideo,
    faceItems,
    enrollName,
    setEnrollName,
    enrollNamePlaceholder: labels.enrolPlaceholder(DEFAULT_CONFIG.ownerName),
    onToggleCamera: () => void toggleCamera(),
    onEnrollFace: (name: string) => void enrollFace(name),
    onDeleteFace,
  };
}
