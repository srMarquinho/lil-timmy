// Presenter for the Face Style & Eye Colour picker section inside the Faces modal.

import { FACE_STYLES, FACE_STYLE_LABELS } from "../../robot/i18n.ts";
import { useRobotStore } from "../../store/useRobotStore.ts";
import { REMOTE_LABELS } from "../../utils/remoteLabels.ts";

export function usePresenter() {
  const language = useRobotStore((s) => s.settings.language);
  const faceStyle = useRobotStore((s) => s.settings.faceStyle);
  const eyeColor = useRobotStore((s) => s.settings.eyeColor);
  const bgColor = useRobotStore((s) => s.settings.bgColor);
  const onSelectFaceStyle = useRobotStore((s) => s.changeFaceStyle);
  const onUpdateEyeColor = useRobotStore((s) => s.updateEyeColor);

  const labels = REMOTE_LABELS[language];

  const faceStyleItems = FACE_STYLES.map((style) => ({
    value: style,
    label: FACE_STYLE_LABELS[language][style],
    active: faceStyle === style,
  }));

  return {
    sectionLabel: labels.faceStyleLabel,
    eyeColourLabel: labels.eyeColourLabel,
    eyeColor,
    bgColor,
    faceStyleItems,
    onSelectFaceStyle,
    onUpdateEyeColor,
  };
}
