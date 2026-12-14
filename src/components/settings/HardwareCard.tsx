import {
  BluetoothIcon,
  CameraIcon,
  CameraOffIcon,
  MicIcon,
  MicOffIcon,
  ShieldAlertIcon,
  SlidersIcon,
  SonarIcon,
} from "../icons/index.tsx";
import { usePresenter } from "./HardwareCard.presenter.ts";

export function HardwareCard() {
  const {
    labels,
    bleConnected,
    bleButtonLabel,
    isListening,
    mic,
    cameraActive,
    camera,
    onToggleBle,
    onToggleMic,
    onToggleCamera,
    onSimEdge,
    onSimBump,
  } = usePresenter();

  return (
    <section className="card">
      <h3 className="with-icon">
        <SlidersIcon size={16} />
        {labels.title}
      </h3>
      <p className="hint">{labels.hint}</p>
      <div className="btn-row">
        <button
          className={`btn-hud ${bleConnected ? "connected" : ""}`}
          type="button"
          aria-pressed={bleConnected}
          onClick={onToggleBle}
        >
          <BluetoothIcon size={16} />
          <span>{bleButtonLabel}</span>
        </button>
        <button
          className={`btn-hud ${isListening ? "active" : ""}`}
          type="button"
          title={mic.title}
          aria-pressed={isListening}
          onClick={onToggleMic}
        >
          {isListening ? <MicIcon size={16} /> : <MicOffIcon size={16} />}
          <span>{mic.label}</span>
        </button>
        <button
          className={`btn-hud ${cameraActive ? "active" : ""}`}
          type="button"
          title={camera.title}
          aria-pressed={cameraActive}
          onClick={onToggleCamera}
        >
          {cameraActive ? <CameraIcon size={16} /> : <CameraOffIcon size={16} />}
          <span>{camera.label}</span>
        </button>
        <button
          className="btn-hud"
          type="button"
          title={labels.testEdgeTitle}
          onClick={onSimEdge}
        >
          <ShieldAlertIcon size={16} />
          <span>{labels.testEdge}</span>
        </button>
        <button
          className="btn-hud"
          type="button"
          title={labels.testWallTitle}
          onClick={onSimBump}
        >
          <SonarIcon size={16} />
          <span>{labels.testWall}</span>
        </button>
      </div>
    </section>
  );
}
