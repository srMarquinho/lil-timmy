import { createElement } from "react";
import { BRAIN_STATUS_ICONS } from "./brainStatusIcons.ts";
import { GamepadIcon, SettingsIcon, UserIcon } from "./icons/index.tsx";
import { usePresenter } from "./TopHud.presenter.ts";

export function TopHud() {
  const {
    currentPerson,
    remoteOpen,
    showAiIcon,
    showStatusPopover,
    statusAreaRef,
    brainStatus,
    remoteLabel,
    settingsLabel,
    onOpenRemote,
    onOpenSettings,
    onToggleStatusPopover,
  } = usePresenter();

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
        <div className="hud-actions" ref={statusAreaRef}>
          {showAiIcon && (
            <button
              className={`btn-hud ${brainStatus.cooldownText ? "hud-ai-with-countdown" : "btn-icon"} btn-hud-plain hud-ai-tone-${brainStatus.tone}`}
              type="button"
              title={brainStatus.tooltip}
              aria-label={brainStatus.tooltip}
              aria-expanded={showStatusPopover}
              onClick={onToggleStatusPopover}
            >
              {brainStatus.cooldownText && (
                <span className="hud-ai-countdown">{brainStatus.cooldownText}</span>
              )}
              {createElement(BRAIN_STATUS_ICONS[brainStatus.visualKey], { size: 19 })}
            </button>
          )}
          <button
            className="btn-hud btn-icon btn-hud-plain"
            type="button"
            title={settingsLabel}
            aria-label={settingsLabel}
            onClick={onOpenSettings}
          >
            <SettingsIcon size={20} />
          </button>
          {showStatusPopover && (
            <div
              className={`hud-status-popover hud-status-popover-${brainStatus.tone}`}
              role="status"
            >
              <strong className="hud-status-popover-title with-icon">
                {createElement(BRAIN_STATUS_ICONS[brainStatus.visualKey], { size: 14 })}
                <span>{brainStatus.label}</span>
              </strong>
              <p className="hud-status-popover-detail">{brainStatus.detail}</p>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
