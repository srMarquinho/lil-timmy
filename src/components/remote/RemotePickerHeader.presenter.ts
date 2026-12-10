// Presenter for the Faces/Voices picker modal header (title, icon, Random, Reset & Close).

import type { ComponentType } from "react";
import { useRobotStore } from "../../store/useRobotStore.ts";
import { REMOTE_LABELS } from "../../utils/remoteLabels.ts";
import { SmileIcon, VolumeIcon, type IconProps } from "../icons/index.tsx";
import type { RemotePickerKind } from "../RemotePickerModal.presenter.ts";

export interface RemotePickerHeaderProps {
  kind: RemotePickerKind;
  onRandom: () => void;
  onReset: () => void;
  onClose: () => void;
}

export const PICKER_HEADER_ICONS: Record<RemotePickerKind, ComponentType<IconProps>> = {
  faces: SmileIcon,
  voices: VolumeIcon,
};

export function usePresenter({ kind, onRandom, onReset, onClose }: RemotePickerHeaderProps) {
  const language = useRobotStore((s) => s.settings.language);
  const labels = REMOTE_LABELS[language];

  return {
    kind,
    title: labels[kind],
    randomLabel: labels.random,
    randomTitle: labels.randomTitle,
    resetLabel: labels.reset,
    resetTitle: labels.resetTitle,
    closeLabel: labels.closePicker,
    onRandom,
    onReset,
    onClose,
  };
}
