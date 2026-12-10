// Ordered list of tabs shown in the full-screen Settings sheet.

export const SETTINGS_TAB_IDS = [
  "play",
  "look",
  "voice",
  "brain",
  "faces",
  "body",
  "screen",
] as const;

export type SettingsTabId = (typeof SETTINGS_TAB_IDS)[number];

export const DEFAULT_SETTINGS_TAB: SettingsTabId = "play";
