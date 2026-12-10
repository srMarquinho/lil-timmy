// Presenter for the big scrollable Faces & Voices selection modal in the Gaming Remote.
// Stays open while tapping items so kids can browse and test faces, styles, eye colours, and voices.

import type { MouseEvent } from "react";
import { useEscapeKey } from "../hooks/useEscapeKey.ts";
import { DEFAULT_CONFIG } from "../robot/config.ts";
import { EXPRESSIONS, FACE_STYLES, pickRandom } from "../robot/i18n.ts";
import { useRobotStore } from "../store/useRobotStore.ts";
import { pickRandomEyeColour } from "../utils/eyeColours.ts";
import { REMOTE_LABELS } from "../utils/remoteLabels.ts";

export type RemotePickerKind = "faces" | "voices";

export interface RemotePickerModalProps {
  kind: RemotePickerKind | null;
  onClose: () => void;
}

export function usePresenter({ kind, onClose }: RemotePickerModalProps) {
  const language = useRobotStore((s) => s.settings.language);
  const expression = useRobotStore((s) => s.expression);
  const faceStyle = useRobotStore((s) => s.settings.faceStyle);
  const eyeColor = useRobotStore((s) => s.settings.eyeColor);
  const voicePreset = useRobotStore((s) => s.settings.voicePreset);
  const voicePresetsMap = useRobotStore((s) => s.settings.voicePresets);

  const onSelectExpression = useRobotStore((s) => s.selectExpression);
  const onUpdateFaceStyle = useRobotStore((s) => s.updateFaceStyle);
  const onUpdateEyeColor = useRobotStore((s) => s.updateEyeColor);
  const onChangeVoice = useRobotStore((s) => s.selectVoice);

  const open = kind !== null;
  useEscapeKey(open, onClose);

  const labels = REMOTE_LABELS[language];
  const isFaces = kind === "faces";

  const onRandom = () => {
    if (isFaces) {
      const otherStyles = FACE_STYLES.filter((s) => s !== faceStyle);
      const otherExpressions = EXPRESSIONS.filter((e) => e !== expression);
      onUpdateFaceStyle(otherStyles.length > 0 ? pickRandom(otherStyles) : faceStyle);
      onUpdateEyeColor(pickRandomEyeColour(eyeColor));
      onSelectExpression(otherExpressions.length > 0 ? pickRandom(otherExpressions) : "happy");
      return;
    }
    const voicePresets = Object.keys(voicePresetsMap);
    const others = voicePresets.filter((p) => p !== voicePreset);
    onChangeVoice(others.length > 0 ? pickRandom(others) : voicePreset);
  };

  const onReset = () => {
    if (isFaces) {
      onUpdateFaceStyle(DEFAULT_CONFIG.faceStyle);
      onUpdateEyeColor(DEFAULT_CONFIG.eyeColor);
      onSelectExpression("happy");
      return;
    }
    onChangeVoice(DEFAULT_CONFIG.voicePreset);
  };

  const onBackdropClick = (ev: MouseEvent<HTMLDivElement>) => {
    if (ev.target === ev.currentTarget) {
      onClose();
    }
  };

  return {
    kind,
    isFaces,
    ariaLabel: isFaces ? labels.facesAria : labels.voicesAria,
    onClose,
    onRandom,
    onReset,
    onBackdropClick,
  };
}
