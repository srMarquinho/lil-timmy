// Icon lookup for the live Voice Engine status badge shared across AI & Fallback voice cards.

import type { ComponentType } from "react";
import type { VoiceStatusKind } from "../../utils/voiceDisplay.ts";
import {
  DatabaseIcon,
  ShieldAlertIcon,
  SparklesIcon,
  VolumeIcon,
  type IconProps,
} from "../icons/index.tsx";

export const VOICE_BADGE_ICONS: Record<VoiceStatusKind, ComponentType<IconProps>> = {
  ai: SparklesIcon,
  cache: DatabaseIcon,
  fallback: ShieldAlertIcon,
  browser: VolumeIcon,
};
