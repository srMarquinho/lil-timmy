// Presenter for the Tank Body & Table-Edge Safety card (BLE connect, edge test & D-pad).

import type { ComponentType } from "react";
import { useRobotStore } from "../../store/useRobotStore.ts";
import { DPAD_ROWS, type DpadCommand } from "../../utils/dpad.ts";
import { SETTINGS_LABELS } from "../../utils/settingsLabels.ts";
import {
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  MusicIcon,
  StopIcon,
  type IconProps,
} from "../icons/index.tsx";

const DPAD_ICONS: Record<DpadCommand, ComponentType<IconProps>> = {
  FWD: ArrowUpIcon,
  LEFT: ArrowLeftIcon,
  STOP: StopIcon,
  RIGHT: ArrowRightIcon,
  BACK: ArrowDownIcon,
  DANCE: MusicIcon,
};

export function usePresenter() {
  const language = useRobotStore((s) => s.settings.language);
  const bleConnected = useRobotStore((s) => s.bleConnected);
  const toggleBle = useRobotStore((s) => s.toggleBle);
  const onSimEdge = useRobotStore((s) => s.simEdge);
  const onManualMove = useRobotStore((s) => s.manualMove);

  const labels = SETTINGS_LABELS[language].body;

  const dpadRows = DPAD_ROWS.map((row) =>
    row.map((cmd) => ({
      cmd,
      label: labels.dpad[cmd],
      Icon: DPAD_ICONS[cmd],
    }))
  );

  return {
    labels,
    bleConnected,
    bleButtonLabel: bleConnected ? labels.disconnect : labels.connect,
    dpadRows,
    onToggleBle: () => void toggleBle(),
    onSimEdge,
    onManualMove,
  };
}
