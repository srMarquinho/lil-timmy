// Ordered list of setup tabs shown in the full-screen Settings sheet.
// Play & Body controls now live in the dedicated Gaming Remote overlay.

export const SETTINGS_TAB_IDS = [
  "hardware",
  "look",
  "voice",
  "faces",
  "brain",
] as const;

export type SettingsTabId = (typeof SETTINGS_TAB_IDS)[number];

export const DEFAULT_SETTINGS_TAB: SettingsTabId = "hardware";
