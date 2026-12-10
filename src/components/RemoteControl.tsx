import { RemoteActions } from "./remote/RemoteActions.tsx";
import { RemoteJoystick } from "./remote/RemoteJoystick.tsx";
import { RemoteTopBar } from "./remote/RemoteTopBar.tsx";
import { usePresenter } from "./RemoteControl.presenter.ts";
import { RemotePickerModal } from "./RemotePickerModal.tsx";

export function RemoteControl() {
  const {
    open,
    openPicker,
    joystickEnabled,
    joystickResetToken,
    title,
    onClose,
    onOpenPicker,
    closePicker,
  } = usePresenter();

  return (
    <section
      className={`remote-overlay ${open ? "is-open" : ""}`}
      aria-hidden={!open}
      inert={!open}
      role="dialog"
      aria-label={title}
    >
      <RemoteTopBar onClose={onClose} />

      <div className="remote-stage">
        <RemoteJoystick enabled={joystickEnabled} resetToken={joystickResetToken} />
        <RemoteActions openPicker={openPicker} onOpenPicker={onOpenPicker} />
      </div>

      <RemotePickerModal kind={openPicker} onClose={closePicker} />
    </section>
  );
}
