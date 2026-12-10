// Ordered list of setup tabs shown in the full-screen Settings sheet.
// Play & fun controls live in the dedicated Gaming Remote overlay.

export const SETTINGS_TAB_IDS = [
  "hardware",
  "profile",
  "faces",
  "ai",
  "fallback",
] as const;

export type SettingsTabId = (typeof SETTINGS_TAB_IDS)[number];

export const DEFAULT_SETTINGS_TAB: SettingsTabId = "hardware";
