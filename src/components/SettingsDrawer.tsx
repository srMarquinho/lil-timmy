import { CloseIcon, SettingsIcon } from "./icons/index.tsx";
import { AiBrainCard } from "./settings/AiBrainCard.tsx";
import { AiVoiceCard } from "./settings/AiVoiceCard.tsx";
import { BrowserVoiceCard } from "./settings/BrowserVoiceCard.tsx";
import { FamilyFacesCard } from "./settings/FamilyFacesCard.tsx";
import { PersonalityCard } from "./settings/PersonalityCard.tsx";
import { QuickControlsCard } from "./settings/QuickControlsCard.tsx";
import { ScreenPowerCard } from "./settings/ScreenPowerCard.tsx";
import { TankBodyCard } from "./settings/TankBodyCard.tsx";
import { usePresenter } from "./SettingsDrawer.presenter.ts";

export function SettingsDrawer() {
  const {
    open,
    robotNameValue,
    ownerNameValue,
    onUpdateName,
    onCommitName,
    onUpdateOwnerName,
    onCommitOwnerName,
    onClose,
  } = usePresenter();

  return (
    <aside className={`drawer ${open ? "" : "hidden"}`} aria-hidden={!open}>
      <div className="drawer-header">
        <h2 className="with-icon">
          <SettingsIcon size={18} />
          Robot Settings
        </h2>
        <button className="btn-hud" type="button" aria-label="Close Settings" onClick={onClose}>
          <CloseIcon />
        </button>
      </div>

      <div className="drawer-body">
        <QuickControlsCard />
        <ScreenPowerCard />
        <PersonalityCard
          robotNameValue={robotNameValue}
          ownerNameValue={ownerNameValue}
          onUpdateName={onUpdateName}
          onCommitName={onCommitName}
          onUpdateOwnerName={onUpdateOwnerName}
          onCommitOwnerName={onCommitOwnerName}
        />
        <AiVoiceCard />
        <BrowserVoiceCard />
        <AiBrainCard />
        <FamilyFacesCard />
        <TankBodyCard />
      </div>
    </aside>
  );
}
