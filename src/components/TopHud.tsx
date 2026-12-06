import {
  BluetoothIcon,
  DatabaseIcon,
  GlobeIcon,
  MicIcon,
  MicOffIcon,
  SettingsIcon,
  ShieldAlertIcon,
  SparklesIcon,
  UserIcon,
  VolumeIcon,
} from "./icons/index.tsx";
import { usePresenter } from "./TopHud.presenter.ts";

export function TopHud() {
  const {
    currentPerson,
    voiceBadge,
    languageLabel,
    isListening,
    micLabel,
    micTitle,
    bleConnected,
    bleLabel,
    onToggleLanguage,
    onToggleMic,
    onToggleBle,
    onOpenSettings,
  } = usePresenter();

  return (
    <header className="hud-top">
      <div className="hud-left">
        <button
          className={`pill voice-pill voice-pill-${voiceBadge.kind}`}
          type="button"
          title={voiceBadge.title}
          onClick={onOpenSettings}
        >
          {voiceBadge.kind === "ai" && <SparklesIcon size={13} />}
          {voiceBadge.kind === "cache" && <DatabaseIcon size={13} />}
          {voiceBadge.kind === "fallback" && <ShieldAlertIcon size={13} />}
          {voiceBadge.kind === "browser" && <VolumeIcon size={13} />}
          {voiceBadge.label}
        </button>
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
        <button className="btn-hud" type="button" title="Settings" aria-label="Settings" onClick={onOpenSettings}>
          <SettingsIcon />
        </button>
      </div>
    </header>
  );
}
