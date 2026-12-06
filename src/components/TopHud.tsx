import {
  BluetoothIcon,
  GlobeIcon,
  MicIcon,
  MicOffIcon,
  SettingsIcon,
  ShieldAlertIcon,
  UserIcon,
} from "./icons/index.tsx";
import { usePresenter } from "./TopHud.presenter.ts";

export function TopHud() {
  const {
    statusPillText,
    currentPerson,
    languageLabel,
    isListening,
    micLabel,
    micTitle,
    bleConnected,
    bleLabel,
    edgeLabel,
    onToggleLanguage,
    onToggleMic,
    onToggleBle,
    onSimEdge,
    onOpenSettings,
  } = usePresenter();

  return (
    <header className="hud-top">
      <div className="hud-left">
        <span className="pill">{statusPillText}</span>
        {currentPerson && (
          <span className="pill pill-subtle">
            <UserIcon size={14} />
            {currentPerson}
          </span>
        )}
      </div>
      <div className="hud-actions">
        <button className="btn-hud" type="button" title="Switch EN / PT-BR" onClick={onToggleLanguage}>
          <GlobeIcon />
          {languageLabel}
        </button>
        <button
          className={`btn-hud ${isListening ? "active" : ""}`}
          type="button"
          title={micTitle}
          aria-pressed={isListening}
          onClick={onToggleMic}
        >
          {isListening ? <MicIcon /> : <MicOffIcon />}
          {micLabel}
        </button>
        <button
          className={`btn-hud ${bleConnected ? "connected" : ""}`}
          type="button"
          title="Connect ESP32 Body"
          onClick={onToggleBle}
        >
          <BluetoothIcon />
          {bleLabel}
        </button>
        <button className="btn-hud" type="button" title="Test Table-Edge Safety" onClick={onSimEdge}>
          <ShieldAlertIcon />
          {edgeLabel}
        </button>
        <button className="btn-hud" type="button" title="Settings" aria-label="Settings" onClick={onOpenSettings}>
          <SettingsIcon />
        </button>
      </div>
    </header>
  );
}
