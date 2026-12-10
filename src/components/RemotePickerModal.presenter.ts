// Presenter for the big scrollable Faces & Voices selection modal in the Gaming Remote.
// Stays open while tapping items so kids can browse and test faces, styles, eye colours, and voices.

import { useEscapeKey } from "../hooks/useEscapeKey.ts";
import {
  EXPRESSIONS,
  EXPRESSION_META,
  FACE_STYLES,
  FACE_STYLE_LABELS,
  getVoicePresetMeta,
  pickRandom,
} from "../robot/i18n.ts";
import { useRobotStore } from "../store/useRobotStore.ts";
import type { Expression, FaceStyle } from "../types.ts";
import { REMOTE_LABELS } from "../utils/remoteLabels.ts";

export type RemotePickerKind = "faces" | "voices";

export interface RemotePickerModalProps {
  kind: RemotePickerKind | null;
  onClose: () => void;
}

export interface PickerTileItem {
  key: string;
  emoji: string;
  label: string;
  active: boolean;
}

export function usePresenter({ kind, onClose }: RemotePickerModalProps) {
  const language = useRobotStore((s) => s.settings.language);
  const expression = useRobotStore((s) => s.expression);
  const faceStyle = useRobotStore((s) => s.settings.faceStyle);
  const eyeColor = useRobotStore((s) => s.settings.eyeColor);
  const bgColor = useRobotStore((s) => s.settings.bgColor);
  const voicePreset = useRobotStore((s) => s.settings.voicePreset);
  const voicePresetsMap = useRobotStore((s) => s.settings.voicePresets);

  const onSelectExpression = useRobotStore((s) => s.selectExpression);
  const onChangeFaceStyle = useRobotStore((s) => s.changeFaceStyle);
  const onUpdateEyeColor = useRobotStore((s) => s.updateEyeColor);
  const onChangeVoice = useRobotStore((s) => s.selectVoice);

  const open = kind !== null;
  useEscapeKey(open, onClose);

  const labels = REMOTE_LABELS[language];
  const voicePresets = Object.keys(voicePresetsMap);
  const isFaces = kind === "faces";

  const items: PickerTileItem[] = isFaces
    ? EXPRESSIONS.map((exp) => {
        const meta = EXPRESSION_META[exp];
        return {
          key: exp,
          emoji: meta.emoji,
          label: meta[language],
          active: expression === exp,
        };
      })
    : voicePresets.map((preset) => {
        const meta = getVoicePresetMeta(preset);
        return {
          key: preset,
          emoji: meta.emoji,
          label: meta[language],
          active: voicePreset === preset,
        };
      });

  const faceStyleItems = FACE_STYLES.map((style) => ({
    value: style,
    label: FACE_STYLE_LABELS[language][style],
    active: faceStyle === style,
  }));

  const onSelectItem = (key: string) => {
    if (isFaces) {
      onSelectExpression(key as Expression);
      return;
    }
    onChangeVoice(key);
  };

  const onRandom = () => {
    if (isFaces) {
      const others = EXPRESSIONS.filter((e) => e !== expression);
      onSelectExpression(others.length > 0 ? pickRandom(others) : "happy");
      return;
    }
    const others = voicePresets.filter((p) => p !== voicePreset);
    onChangeVoice(others.length > 0 ? pickRandom(others) : voicePreset);
  };

  const onSelectFaceStyle = (style: FaceStyle) => {
    onChangeFaceStyle(style);
  };

  return {
    open,
    isFaces,
    title: isFaces ? labels.faces : labels.voices,
    ariaLabel: isFaces ? labels.facesAria : labels.voicesAria,
    labels,
    eyeColor,
    bgColor,
    faceStyleItems,
    items,
    onClose,
    onRandom,
    onSelectItem,
    onSelectFaceStyle,
    onUpdateEyeColor,
  };
}
