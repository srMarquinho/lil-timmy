import { SettingsIcon, UserIcon } from "./icons/index.tsx";
import { usePresenter } from "./TopHud.presenter.ts";

export function TopHud() {
  const { currentPerson, onOpenSettings } = usePresenter();

  return (
    <header className="hud-top">
      <div className="hud-left">
        {currentPerson && (
          <span className="pill pill-subtle">
            <UserIcon size={14} />
            {currentPerson}
          </span>
        )}
      </div>
      <div className="hud-actions">
        <button
          className="btn-hud"
          type="button"
          title="Settings"
          aria-label="Settings"
          onClick={onOpenSettings}
        >
          <SettingsIcon />
        </button>
      </div>
    </header>
  );
}
