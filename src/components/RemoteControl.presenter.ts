// Presenter for the see-through Gaming Remote overlay:
// virtual hold-to-drive thumbstick, standby mode, quick tricks,
// and big scrollable Faces/Voices picker modals.

import { useCallback, useRef, useState, type PointerEvent } from "react";
import { useEscapeKey } from "../hooks/useEscapeKey.ts";
import { useHoldToDrive } from "../hooks/useHoldToDrive.ts";
import { useRobotStore } from "../store/useRobotStore.ts";
import { resolveJoystickInput } from "../utils/joystick.ts";
import { REMOTE_LABELS } from "../utils/remoteLabels.ts";
import type { RemotePickerKind } from "./RemotePickerModal.presenter.ts";

export function usePresenter() {
  const open = useRobotStore((s) => s.remoteOpen);
  const language = useRobotStore((s) => s.settings.language);

  const onClose = useRobotStore((s) => s.closeRemote);
  const onEnterStandby = useRobotStore((s) => s.enterStandby);
  const onQuickChip = useRobotStore((s) => s.quickChip);
  const onManualMove = useRobotStore((s) => s.manualMove);

  const [openPicker, setOpenPicker] = useState<RemotePickerKind | null>(null);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const [isDraggingStick, setIsDraggingStick] = useState(false);
  const stickPointerIdRef = useRef<number | null>(null);

  const { activeDirection, setDirection, stop } = useHoldToDrive({
    enabled: open && openPicker === null,
    onMove: onManualMove,
  });

  const handleClose = useCallback(() => {
    stop();
    setKnobOffset({ x: 0, y: 0 });
    setIsDraggingStick(false);
    stickPointerIdRef.current = null;
    setOpenPicker(null);
    onClose();
  }, [onClose, stop]);

  // First Escape closes the picker modal; Escape when no modal is open closes the Remote.
  useEscapeKey(open && openPicker === null, handleClose);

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
      setKnobOffset({ x: reading.knobX, y: reading.knobY });
      setDirection(reading.direction);
    },
    [setDirection]
  );

  const onStickPointerDown = useCallback(
    (ev: PointerEvent<HTMLDivElement>) => {
      if (stickPointerIdRef.current !== null) return;
      stickPointerIdRef.current = ev.pointerId;
      setIsDraggingStick(true);
      try {
        ev.currentTarget.setPointerCapture(ev.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable (e.g. synthetic test events)
      }
      updateStickFromEvent(ev);
    },
    [updateStickFromEvent]
  );

  const onStickPointerMove = useCallback(
    (ev: PointerEvent<HTMLDivElement>) => {
      if (stickPointerIdRef.current !== ev.pointerId) return;
      updateStickFromEvent(ev);
    },
    [updateStickFromEvent]
  );

  const releaseStick = useCallback(
    (ev: PointerEvent<HTMLDivElement>) => {
      if (stickPointerIdRef.current !== ev.pointerId) return;
      stickPointerIdRef.current = null;
      setIsDraggingStick(false);
      setKnobOffset({ x: 0, y: 0 });
      setDirection(null);
    },
    [setDirection]
  );

  const labels = REMOTE_LABELS[language];

  const openFacesPicker = () => {
    stop();
    setOpenPicker("faces");
  };

  const openVoicesPicker = () => {
    stop();
    setOpenPicker("voices");
  };

  const closePicker = useCallback(() => {
    setOpenPicker(null);
  }, []);

  return {
    open,
    openPicker,
    labels,
    activeDirection,
    activeDirectionLabel: activeDirection ? labels.directions[activeDirection] : null,
    knobOffset,
    isDraggingStick,
    onClose: handleClose,
    onEnterStandby,
    onQuickChip,
    openFacesPicker,
    openVoicesPicker,
    closePicker,
    onStickPointerDown,
    onStickPointerMove,
    onStickPointerUp: releaseStick,
  };
}
