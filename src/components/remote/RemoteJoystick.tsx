import { usePresenter, type RemoteJoystickProps } from "./RemoteJoystick.presenter.ts";

export function RemoteJoystick(props: RemoteJoystickProps) {
  const {
    ariaLabel,
    isActive,
    isDragging,
    knobOffset,
    arrows,
    onPointerDown,
    onPointerMove,
    onPointerUp,
  } = usePresenter(props);

  return (
    <div className="remote-left-pod">
      <div
        className={`joystick-pad ${isActive ? "is-active" : ""}`}
        role="application"
        aria-label={ariaLabel}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onLostPointerCapture={onPointerUp}
      >
        {arrows.map(({ direction, className, Icon, active }) => (
          <span
            key={direction}
            className={`joystick-arrow ${className} ${active ? "active" : ""}`}
          >
            <Icon size={14} />
          </span>
        ))}

        <div
          className={`joystick-knob ${isDragging ? "is-dragging" : ""}`}
          style={{ transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)` }}
        />
      </div>
    </div>
  );
}
