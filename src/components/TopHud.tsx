import { GamepadIcon, SettingsIcon, UserIcon } from "./icons/index.tsx";
import { usePresenter } from "./TopHud.presenter.ts";

export function TopHud() {
  const { currentPerson, remoteOpen, remoteLabel, settingsLabel, onOpenRemote, onOpenSettings } =
    usePresenter();

  return (
    <header className="hud-top">
      <div className="hud-left">
        {!remoteOpen && (
          <button
            className="btn-hud btn-icon btn-hud-plain"
            type="button"
            title={remoteLabel}
            aria-label={remoteLabel}
            onClick={onOpenRemote}
          >
            <GamepadIcon size={20} />
          </button>
        )}
        {currentPerson && !remoteOpen && (
          <span className="pill pill-subtle">
            <UserIcon size={14} />
            {currentPerson}
          </span>
        )}
      </div>
      {!remoteOpen && (
        <div className="hud-actions">
          <button
            className="btn-hud btn-icon btn-hud-plain"
            type="button"
            title={settingsLabel}
            aria-label={settingsLabel}
            onClick={onOpenSettings}
          >
            <SettingsIcon size={20} />
          </button>
        </div>
      )}
    </header>
  );
}
