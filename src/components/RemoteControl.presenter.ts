// Presenter for the see-through Gaming Remote overlay:
// coordinates overlay visibility, Escape key handling, the Faces/Voices picker, and the Type-to-Talk modal.

import { useCallback, useState } from "react";
import { useEscapeKey } from "../hooks/useEscapeKey.ts";
import { useRobotStore } from "../store/useRobotStore.ts";
import { REMOTE_LABELS } from "../utils/remoteLabels.ts";
import type { RemotePickerKind } from "./RemotePickerModal.presenter.ts";

export function usePresenter() {
  const open = useRobotStore((s) => s.remoteOpen);
  const language = useRobotStore((s) => s.settings.language);
  const closeRemote = useRobotStore((s) => s.closeRemote);

  const [openPicker, setOpenPicker] = useState<RemotePickerKind | null>(null);
  const [typeOpen, setTypeOpen] = useState(false);
  const [joystickResetToken, setJoystickResetToken] = useState(0);

  const joystickEnabled = open && openPicker === null && !typeOpen;

  const handleClose = useCallback(() => {
    setJoystickResetToken((n) => n + 1);
    setOpenPicker(null);
    setTypeOpen(false);
    closeRemote();
  }, [closeRemote]);

  // First Escape closes any open modal; Escape when no modal is open closes the Remote.
  useEscapeKey(joystickEnabled, handleClose);

  const onOpenPicker = useCallback((kind: RemotePickerKind) => {
    setJoystickResetToken((n) => n + 1);
    setTypeOpen(false);
    setOpenPicker(kind);
  }, []);

  const closePicker = useCallback(() => {
    setOpenPicker(null);
  }, []);

  const onOpenType = useCallback(() => {
    setJoystickResetToken((n) => n + 1);
    setOpenPicker(null);
    setTypeOpen(true);
  }, []);

  const closeType = useCallback(() => {
    setTypeOpen(false);
  }, []);

  return {
    open,
    openPicker,
    typeOpen,
    joystickEnabled,
    joystickResetToken,
    title: REMOTE_LABELS[language].title,
    onClose: handleClose,
    onOpenPicker,
    closePicker,
    onOpenType,
    closeType,
  };
}
