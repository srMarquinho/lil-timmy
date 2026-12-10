// Presenter for the big scrollable Faces & Voices selection modal in the Gaming Remote.
// Stays open while tapping items so kids can browse and test faces, styles, eye colours, and voices.

import type { MouseEvent } from "react";
import { useEscapeKey } from "../hooks/useEscapeKey.ts";
import { EXPRESSIONS, pickRandom } from "../robot/i18n.ts";
import { useRobotStore } from "../store/useRobotStore.ts";
import { REMOTE_LABELS } from "../utils/remoteLabels.ts";

export type RemotePickerKind = "faces" | "voices";

export interface RemotePickerModalProps {
  kind: RemotePickerKind | null;
  onClose: () => void;
}

export function usePresenter({ kind, onClose }: RemotePickerModalProps) {
  const language = useRobotStore((s) => s.settings.language);
  const expression = useRobotStore((s) => s.expression);
  const voicePreset = useRobotStore((s) => s.settings.voicePreset);
  const voicePresetsMap = useRobotStore((s) => s.settings.voicePresets);

  const onSelectExpression = useRobotStore((s) => s.selectExpression);
  const onChangeVoice = useRobotStore((s) => s.selectVoice);

  const open = kind !== null;
  useEscapeKey(open, onClose);

  const labels = REMOTE_LABELS[language];
  const isFaces = kind === "faces";

  const onRandom = () => {
    if (isFaces) {
      const others = EXPRESSIONS.filter((e) => e !== expression);
      onSelectExpression(others.length > 0 ? pickRandom(others) : "happy");
      return;
    }
    const voicePresets = Object.keys(voicePresetsMap);
    const others = voicePresets.filter((p) => p !== voicePreset);
    onChangeVoice(others.length > 0 ? pickRandom(others) : voicePreset);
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
    onBackdropClick,
  };
}
