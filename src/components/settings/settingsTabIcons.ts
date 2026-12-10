// Icon lookup for each Settings tab in the navigation rail.

import type { ComponentType } from "react";
import type { SettingsTabId } from "../../utils/settingsTabs.ts";
import {
  BrainIcon,
  EyeIcon,
  RobotIcon,
  SlidersIcon,
  VolumeIcon,
  type IconProps,
} from "../icons/index.tsx";

export const SETTINGS_TAB_ICONS: Record<SettingsTabId, ComponentType<IconProps>> = {
  hardware: SlidersIcon,
  profile: RobotIcon,
  faces: EyeIcon,
  brain: BrainIcon,
  voice: VolumeIcon,
};
