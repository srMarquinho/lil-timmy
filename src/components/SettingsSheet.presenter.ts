// Presenter for the full-screen tabbed Settings sheet: tabs, Escape key & keyboard scroll.

import { useEscapeKey } from "../hooks/useEscapeKey.ts";
import { useScrollFocusedFieldIntoView } from "../hooks/useScrollFocusedFieldIntoView.ts";
import { useRobotStore } from "../store/useRobotStore.ts";
import { SETTINGS_LABELS } from "../utils/settingsLabels.ts";
import { SETTINGS_TAB_IDS } from "../utils/settingsTabs.ts";
import { SETTINGS_TAB_ICONS } from "./settings/settingsTabIcons.ts";
import { SETTINGS_TAB_PANELS } from "./settings/settingsTabPanels.ts";

export function usePresenter() {
  const open = useRobotStore((s) => s.drawerOpen);
  const activeTab = useRobotStore((s) => s.settingsTab);
  const language = useRobotStore((s) => s.settings.language);
  const onSelectTab = useRobotStore((s) => s.selectSettingsTab);
  const onClose = useRobotStore((s) => s.closeSettings);

  useEscapeKey(open, onClose);
  const onBodyFocus = useScrollFocusedFieldIntoView();

  const labels = SETTINGS_LABELS[language];
  const tabs = SETTINGS_TAB_IDS.map((id) => ({
    id,
    label: labels.tabs[id],
    Icon: SETTINGS_TAB_ICONS[id],
    active: id === activeTab,
    panels: SETTINGS_TAB_PANELS[id],
  }));

  return {
    open,
    activeTab,
    tabs,
    sheetTitle: labels.sheet.title,
    title: labels.tabs[activeTab],
    closeLabel: labels.sheet.close,
    onSelectTab,
    onClose,
    onBodyFocus,
  };
}
