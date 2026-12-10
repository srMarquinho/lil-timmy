// Icon lookup for the per-card Voice status badges on the Voice tab.

import type { ComponentType } from "react";
import type { VoiceBadgeIconKey } from "../../utils/voiceDisplay.ts";
import {
  CheckCircleIcon,
  DatabaseIcon,
  ShieldAlertIcon,
  SparklesIcon,
  VolumeIcon,
  WifiOffIcon,
  type IconProps,
} from "../icons/index.tsx";

export const VOICE_BADGE_ICONS: Record<VoiceBadgeIconKey, ComponentType<IconProps>> = {
  ai: SparklesIcon,
  cache: DatabaseIcon,
  active: CheckCircleIcon,
  standby: VolumeIcon,
  off: VolumeIcon,
  quota: SparklesIcon,
  offline: WifiOffIcon,
  error: ShieldAlertIcon,
};
