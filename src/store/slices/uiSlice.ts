// UI slice: owns whether the Settings sheet or Gaming Remote overlay is open, and the active Settings tab.

import { DEFAULT_SETTINGS_TAB } from "../../utils/settingsTabs.ts";
import type { RobotStoreContext, RobotStoreState, StoreSet } from "../types.ts";

export type UiSlice = Pick<
  RobotStoreState,
  | "drawerOpen"
  | "remoteOpen"
  | "settingsTab"
  | "openSettings"
  | "closeSettings"
  | "selectSettingsTab"
  | "openRemote"
  | "closeRemote"
>;

export function createUiSlice(set: StoreSet, ctx: RobotStoreContext): UiSlice {
  return {
    drawerOpen: false,
    remoteOpen: false,
    settingsTab: DEFAULT_SETTINGS_TAB,

    openSettings: (tab = DEFAULT_SETTINGS_TAB) => {
      ctx.recordInteraction();
      set({ drawerOpen: true, remoteOpen: false, settingsTab: tab });
    },

    closeSettings: () => set({ drawerOpen: false }),

    selectSettingsTab: (tab) => {
      ctx.recordInteraction();
      set({ settingsTab: tab });
    },

    openRemote: () => {
      ctx.recordInteraction();
      set({ remoteOpen: true, drawerOpen: false });
    },

    closeRemote: () => set({ remoteOpen: false }),
  };
}
