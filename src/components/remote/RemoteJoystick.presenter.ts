// Presenter for the Gaming Remote's virtual hold-to-drive thumbstick.
// Tracks thumb drag offsets, converts them into 4-way tank directions,
// and stops the robot safely whenever the thumb lifts or the remote closes.

import { useCallback, useState, type ComponentType, type PointerEvent } from "react";
import { useHoldToDrive } from "../../hooks/useHoldToDrive.ts";
import { useRobotStore } from "../../store/useRobotStore.ts";
import { resolveJoystickInput, type DriveDirection } from "../../utils/joystick.ts";
import { REMOTE_LABELS } from "../../utils/remoteLabels.ts";
import {
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  type IconProps,
} from "../icons/index.tsx";

export interface RemoteJoystickProps {
  enabled: boolean;
  /** Incrementing this token cancels any active drag and snaps the knob back to centre. */
  resetToken?: number;
}

interface JoystickArrowSpec {
  direction: DriveDirection;
  className: string;
  Icon: ComponentType<IconProps>;
}

interface DragState {
  token: number;
  pointerId: number;
  offset: { x: number; y: number };
}

const ZERO_OFFSET = { x: 0, y: 0 };

const JOYSTICK_ARROWS: readonly JoystickArrowSpec[] = [
  { direction: "FWD", className: "joystick-up", Icon: ArrowUpIcon },
  { direction: "BACK", className: "joystick-down", Icon: ArrowDownIcon },
  { direction: "LEFT", className: "joystick-left", Icon: ArrowLeftIcon },
  { direction: "RIGHT", className: "joystick-right", Icon: ArrowRightIcon },
];

export function usePresenter({ enabled, resetToken = 0 }: RemoteJoystickProps) {
  const language = useRobotStore((s) => s.settings.language);
  const onManualMove = useRobotStore((s) => s.manualMove);

  const [dragState, setDragState] = useState<DragState | null>(null);

  const { activeDirection, setDirection } = useHoldToDrive({
    enabled,
    onMove: onManualMove,
  });

  const activeDrag =
    enabled && dragState !== null && dragState.token === resetToken
      ? dragState
      : null;

  const updateStickFromEvent = useCallback(
    (ev: PointerEvent<HTMLDivElement>) => {
      const rect = ev.currentTarget.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const maxRadius = rect.width * 0.34;
      const reading = resolveJoystickInput(
        ev.clientX - centerX,
        ev.clientY - centerY,
        maxRadius
      );
      setDragState({
        token: resetToken,
        pointerId: ev.pointerId,
        offset: { x: reading.knobX, y: reading.knobY },
      });
      setDirection(reading.direction);
    },
    [resetToken, setDirection]
  );

  const onPointerDown = useCallback(
    (ev: PointerEvent<HTMLDivElement>) => {
      if (!enabled || activeDrag !== null) return;
      try {
        ev.currentTarget.setPointerCapture(ev.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable (e.g. synthetic test events)
      }
      updateStickFromEvent(ev);
    },
    [activeDrag, enabled, updateStickFromEvent]
  );

  const onPointerMove = useCallback(
    (ev: PointerEvent<HTMLDivElement>) => {
      if (!activeDrag || activeDrag.pointerId !== ev.pointerId) return;
      updateStickFromEvent(ev);
    },
    [activeDrag, updateStickFromEvent]
  );

  const onPointerUp = useCallback(
    (ev: PointerEvent<HTMLDivElement>) => {
      if (!dragState || dragState.pointerId !== ev.pointerId) return;
      setDragState(null);
      setDirection(null);
    },
    [dragState, setDirection]
  );

  const arrows = JOYSTICK_ARROWS.map((arrow) => ({
    ...arrow,
    active: activeDirection === arrow.direction,
  }));

  return {
    ariaLabel: REMOTE_LABELS[language].joystickAria,
    isActive: activeDirection !== null,
    isDragging: activeDrag !== null,
    knobOffset: activeDrag ? activeDrag.offset : ZERO_OFFSET,
    arrows,
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
