import {
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  BluetoothIcon,
  GamepadIcon,
  MusicIcon,
  ShieldAlertIcon,
  StopIcon,
} from "../icons/index.tsx";
import { usePresenter } from "./TankBodyCard.presenter.ts";

export function TankBodyCard() {
  const { bleConnected, onToggleBle, onSimEdge, onManualMove } = usePresenter();

  return (
    <section className="card">
      <h3 className="with-icon">
        <GamepadIcon size={15} />
        Tank Body &amp; Table-Edge Safety
      </h3>
      <div className="btn-row">
        <button className="btn-primary" type="button" onClick={onToggleBle}>
          <BluetoothIcon size={14} />
          {bleConnected ? "Disconnect ESP32" : "Connect ESP32"}
        </button>
        <button className="btn-secondary" type="button" onClick={onSimEdge}>
          <ShieldAlertIcon size={14} />
          Test Table Edge
        </button>
      </div>
      <div className="dpad">
        <button className="dpad-btn" type="button" title="Forward" aria-label="Forward" onClick={() => onManualMove("FWD")}>
          <ArrowUpIcon size={18} />
        </button>
        <div className="dpad-mid">
          <button className="dpad-btn" type="button" title="Left" aria-label="Left" onClick={() => onManualMove("LEFT")}>
            <ArrowLeftIcon size={18} />
          </button>
          <button className="dpad-btn" type="button" title="Stop" aria-label="Stop" onClick={() => onManualMove("STOP")}>
            <StopIcon size={16} />
          </button>
          <button className="dpad-btn" type="button" title="Right" aria-label="Right" onClick={() => onManualMove("RIGHT")}>
            <ArrowRightIcon size={18} />
          </button>
        </div>
        <div className="dpad-mid">
          <button className="dpad-btn" type="button" title="Backward" aria-label="Backward" onClick={() => onManualMove("BACK")}>
            <ArrowDownIcon size={18} />
          </button>
          <button className="dpad-btn" type="button" title="Dance" aria-label="Dance" onClick={() => onManualMove("DANCE")}>
            <MusicIcon size={18} />
          </button>
        </div>
      </div>
    </section>
  );
}
