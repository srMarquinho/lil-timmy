// Presenter for the see-through Gaming Remote overlay:
// coordinates overlay visibility, Escape key handling, and the Faces/Voices picker modal.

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
  const [joystickResetToken, setJoystickResetToken] = useState(0);

  const joystickEnabled = open && openPicker === null;

  const handleClose = useCallback(() => {
    setJoystickResetToken((n) => n + 1);
    setOpenPicker(null);
    closeRemote();
  }, [closeRemote]);

  // First Escape closes the picker modal; Escape when no modal is open closes the Remote.
  useEscapeKey(joystickEnabled, handleClose);

  const onOpenPicker = useCallback((kind: RemotePickerKind) => {
    setJoystickResetToken((n) => n + 1);
    setOpenPicker(kind);
  }, []);

  const closePicker = useCallback(() => {
    setOpenPicker(null);
  }, []);

  return {
    open,
    openPicker,
    joystickEnabled,
    joystickResetToken,
    title: REMOTE_LABELS[language].title,
    onClose: handleClose,
    onOpenPicker,
    closePicker,
  };
}
