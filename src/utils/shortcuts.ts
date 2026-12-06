// Keyboard shortcut lookup tables for laptop simulation mode.

import type { TouchSpot } from "../types.ts";

export const PET_SHORTCUT_BY_KEY: Record<string, TouchSpot> = {
  "1": "head",
  "2": "left_cheek",
  "3": "right_cheek",
  "4": "back",
  "5": "stroke",
  "6": "double_tap",
};
