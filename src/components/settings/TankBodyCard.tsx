import { BluetoothIcon, GamepadIcon, ShieldAlertIcon } from "../icons/index.tsx";
import { usePresenter } from "./TankBodyCard.presenter.ts";

export function TankBodyCard() {
  const { labels, bleConnected, bleButtonLabel, dpadRows, onToggleBle, onSimEdge, onManualMove } =
    usePresenter();

  return (
    <section className="card">
      <h3 className="with-icon">
        <GamepadIcon size={16} />
        {labels.title}
      </h3>
      <div className="split">
        <div className="split-col">
          <p className="hint">{labels.hint}</p>
          <div className="btn-row">
            <button
              className={`btn-primary ${bleConnected ? "connected" : ""}`}
              type="button"
              onClick={onToggleBle}
            >
              <BluetoothIcon size={16} />
              {bleButtonLabel}
            </button>
            <button className="btn-secondary" type="button" onClick={onSimEdge}>
              <ShieldAlertIcon size={16} />
              {labels.testEdge}
            </button>
          </div>
        </div>
        <div className="dpad">
          {dpadRows.map((row) => (
            <div key={row.map((btn) => btn.cmd).join("-")} className="dpad-row">
              {row.map(({ cmd, label, Icon }) => (
                <button
                  key={cmd}
                  className="dpad-btn"
                  type="button"
                  title={label}
                  aria-label={label}
                  onClick={() => onManualMove(cmd)}
                >
                  <Icon size={20} />
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
