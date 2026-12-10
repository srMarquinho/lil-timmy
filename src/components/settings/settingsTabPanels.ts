// Maps each Settings tab ID to the card components rendered inside its pane.

import type { ComponentType } from "react";
import type { SettingsTabId } from "../../utils/settingsTabs.ts";
import { AiBrainCard } from "./AiBrainCard.tsx";
import { AiVoiceCard } from "./AiVoiceCard.tsx";
import { BrowserVoiceCard } from "./BrowserVoiceCard.tsx";
import { FamilyFacesCard } from "./FamilyFacesCard.tsx";
import { HardwareCard } from "./HardwareCard.tsx";
import { PersonalityCard } from "./PersonalityCard.tsx";
import { ScreenPowerCard } from "./ScreenPowerCard.tsx";

export const SETTINGS_TAB_PANELS: Record<SettingsTabId, readonly ComponentType[]> = {
  look: [PersonalityCard],
  voice: [AiVoiceCard, BrowserVoiceCard],
  brain: [AiBrainCard],
  faces: [FamilyFacesCard],
  hardware: [HardwareCard, ScreenPowerCard],
};
