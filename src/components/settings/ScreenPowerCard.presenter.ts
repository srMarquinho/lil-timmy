// Presenter for the Screen & Battery card (configurable always-on inactivity timeout).

import { useRobotStore } from "../../store/useRobotStore.ts";
import { SCREEN_ALWAYS_ON_OPTIONS, type ScreenAlwaysOnOption } from "../../types.ts";
import {
  SCREEN_ALWAYS_ON_BY_VALUE,
  SCREEN_ALWAYS_ON_LABELS,
  SETTINGS_LABELS,
} from "../../utils/uiLabels.ts";

export function parseScreenAlwaysOnValue(raw: string): ScreenAlwaysOnOption {
  return SCREEN_ALWAYS_ON_BY_VALUE[raw] ?? 30;
}

export function usePresenter() {
  const language = useRobotStore((s) => s.settings.language);
  const screenAlwaysOnMinutes = useRobotStore((s) => s.settings.screenAlwaysOnMinutes);
  const changeScreenAlwaysOn = useRobotStore((s) => s.changeScreenAlwaysOn);

  const labels = SETTINGS_LABELS[language];
  const optionLabels = SCREEN_ALWAYS_ON_LABELS[language];

  const alwaysOnOptions = SCREEN_ALWAYS_ON_OPTIONS.map((opt) => ({
    value: String(opt),
    label: optionLabels[opt],
  }));

  const onChangeScreenAlwaysOn = (rawValue: string) => {
    changeScreenAlwaysOn(parseScreenAlwaysOnValue(rawValue));
  };

  return {
    title: labels.screenPowerTitle,
    fieldLabel: labels.screenAlwaysOnLabel,
    hint: labels.screenAlwaysOnHint,
    selectedValue: String(screenAlwaysOnMinutes),
    alwaysOnOptions,
    onChangeScreenAlwaysOn,
  };
}
