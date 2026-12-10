import {
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  CloseIcon,
  DonutIcon,
  LaughIcon,
  MusicIcon,
  SmileIcon,
  VolumeIcon,
} from "./icons/index.tsx";
import { usePresenter } from "./RemoteControl.presenter.ts";
import { RemotePickerModal } from "./RemotePickerModal.tsx";

export function RemoteControl() {
  const {
    open,
    openPicker,
    labels,
    activeDirection,
    activeDirectionLabel,
    knobOffset,
    isDraggingStick,
    onClose,
    onEnterStandby,
    onQuickChip,
    openFacesPicker,
    openVoicesPicker,
    closePicker,
    onStickPointerDown,
    onStickPointerMove,
    onStickPointerUp,
  } = usePresenter();

  return (
    <section
      className={`remote-overlay ${open ? "is-open" : ""}`}
      aria-hidden={!open}
      inert={!open}
      role="dialog"
      aria-label={labels.title}
    >
      <header className="remote-top-bar">
        <div className="remote-bar-group">
          <button
            className="btn-hud"
            type="button"
            title={labels.standbyButtonTitle}
            onClick={onEnterStandby}
          >
            <DonutIcon size={16} />
            <span>{labels.standbyButtonLabel}</span>
          </button>
        </div>

        <button
          className="btn-hud btn-icon"
          type="button"
          title={labels.close}
          aria-label={labels.close}
          onClick={onClose}
        >
          <CloseIcon size={20} />
        </button>
      </header>

      <div className="remote-stage">
        <div className="remote-left-pod">
          <div
            className={`joystick-pad ${activeDirection ? "is-active" : ""}`}
            role="application"
            aria-label={labels.joystickAria}
            onPointerDown={onStickPointerDown}
            onPointerMove={onStickPointerMove}
            onPointerUp={onStickPointerUp}
            onPointerCancel={onStickPointerUp}
            onLostPointerCapture={onStickPointerUp}
          >
            <span className={`joystick-arrow joystick-up ${activeDirection === "FWD" ? "active" : ""}`}>
              <ArrowUpIcon size={14} />
            </span>
            <span className={`joystick-arrow joystick-down ${activeDirection === "BACK" ? "active" : ""}`}>
              <ArrowDownIcon size={14} />
            </span>
            <span className={`joystick-arrow joystick-left ${activeDirection === "LEFT" ? "active" : ""}`}>
              <ArrowLeftIcon size={14} />
            </span>
            <span className={`joystick-arrow joystick-right ${activeDirection === "RIGHT" ? "active" : ""}`}>
              <ArrowRightIcon size={14} />
            </span>

            <div
              className={`joystick-knob ${isDraggingStick ? "is-dragging" : ""}`}
              style={{ transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)` }}
            />
          </div>

          <span className={`remote-dir-pill ${activeDirectionLabel ? "is-visible" : ""}`}>
            {activeDirectionLabel ?? "\u00A0"}
          </span>
        </div>

        <div className="remote-right-pod">
          <div className="remote-actions">
            <button
              className="remote-action-btn"
              type="button"
              onClick={() => onQuickChip("dance")}
            >
              <MusicIcon size={20} />
              <span>{labels.dance}</span>
            </button>
            <button
              className="remote-action-btn"
              type="button"
              onClick={() => onQuickChip("joke")}
            >
              <LaughIcon size={20} />
              <span>{labels.joke}</span>
            </button>
            <button
              className={`remote-action-btn ${openPicker === "faces" ? "chip-active" : ""}`}
              type="button"
              aria-expanded={openPicker === "faces"}
              onClick={openFacesPicker}
            >
              <SmileIcon size={20} />
              <span>{labels.faces}</span>
            </button>
            <button
              className={`remote-action-btn ${openPicker === "voices" ? "chip-active" : ""}`}
              type="button"
              aria-expanded={openPicker === "voices"}
              onClick={openVoicesPicker}
            >
              <VolumeIcon size={20} />
              <span>{labels.voices}</span>
            </button>
          </div>
        </div>
      </div>

      <RemotePickerModal kind={openPicker} onClose={closePicker} />
    </section>
  );
}
