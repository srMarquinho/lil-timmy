// UI slice: owns whether the Settings sheet is open and which tab is active.

import { DEFAULT_SETTINGS_TAB } from "../../utils/settingsTabs.ts";
import type { RobotStoreContext, RobotStoreState, StoreSet } from "../types.ts";

export type UiSlice = Pick<
  RobotStoreState,
  "drawerOpen" | "settingsTab" | "openSettings" | "closeSettings" | "selectSettingsTab"
>;

export function createUiSlice(set: StoreSet, ctx: RobotStoreContext): UiSlice {
  return {
    drawerOpen: false,
    settingsTab: DEFAULT_SETTINGS_TAB,

    openSettings: () => {
      ctx.recordInteraction();
      set({ drawerOpen: true });
    },

    closeSettings: () => set({ drawerOpen: false }),

    selectSettingsTab: (tab) => {
      ctx.recordInteraction();
      set({ settingsTab: tab });
    },
  };
}
