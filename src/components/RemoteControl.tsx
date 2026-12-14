import { RemoteActions } from "./remote/RemoteActions.tsx";
import { RemoteJoystick } from "./remote/RemoteJoystick.tsx";
import { RemoteTopBar } from "./remote/RemoteTopBar.tsx";
import { RemoteTypeModal } from "./remote/RemoteTypeModal.tsx";
import { usePresenter } from "./RemoteControl.presenter.ts";
import { RemotePickerModal } from "./RemotePickerModal.tsx";

export function RemoteControl() {
  const {
    open,
    openPicker,
    typeOpen,
    joystickEnabled,
    joystickResetToken,
    title,
    onClose,
    onOpenPicker,
    closePicker,
    onOpenType,
    closeType,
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
        <RemoteActions
          openPicker={openPicker}
          typeOpen={typeOpen}
          onOpenPicker={onOpenPicker}
          onOpenType={onOpenType}
        />
      </div>

      <RemotePickerModal kind={openPicker} onClose={closePicker} />
      <RemoteTypeModal open={typeOpen} onClose={closeType} />
    </section>
  );
}
