// Lookup table mapping each AI Brain visual state to its monochrome SVG icon.

import type { ComponentType } from "react";
import type { BrainVisualKey } from "../types.ts";
import {
  BrainIcon,
  KeyIcon,
  ShieldAlertIcon,
  SparklesIcon,
  WifiOffIcon,
  type IconProps,
} from "./icons/index.tsx";

export const BRAIN_STATUS_ICONS: Record<BrainVisualKey, ComponentType<IconProps>> = {
  ai: SparklesIcon,
  offline: BrainIcon,
  "fallback-offline": WifiOffIcon,
  "fallback-invalid-key": KeyIcon,
  "fallback-quota": SparklesIcon,
  "fallback-error": ShieldAlertIcon,
};
