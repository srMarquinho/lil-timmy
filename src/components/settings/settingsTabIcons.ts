// Icon lookup for each Settings tab in the navigation rail.

import type { ComponentType } from "react";
import type { SettingsTabId } from "../../utils/settingsTabs.ts";
import {
  BrainIcon,
  ClockIcon,
  EyeIcon,
  GamepadIcon,
  RobotIcon,
  SmileIcon,
  VolumeIcon,
  type IconProps,
} from "../icons/index.tsx";

export const SETTINGS_TAB_ICONS: Record<SettingsTabId, ComponentType<IconProps>> = {
  play: SmileIcon,
  look: RobotIcon,
  voice: VolumeIcon,
  brain: BrainIcon,
  faces: EyeIcon,
  body: GamepadIcon,
  screen: ClockIcon,
};
