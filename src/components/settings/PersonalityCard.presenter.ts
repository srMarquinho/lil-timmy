// Presenter for the Profile tab card (robot name, owner name, home city & language).
// Face Style and Eye Colour live in the Gaming Remote Faces modal for kid play.

import { useDraftTextField } from "../../hooks/useDraftTextField.ts";
import { useRobotStore } from "../../store/useRobotStore.ts";
import type { Language } from "../../types.ts";
import { SETTINGS_LABELS } from "../../utils/settingsLabels.ts";

const LANGUAGE_CHOICES: readonly Language[] = ["en", "pt"];

export function usePresenter() {
  const language = useRobotStore((s) => s.settings.language);
  const robotName = useRobotStore((s) => s.settings.robotName);
  const ownerName = useRobotStore((s) => s.settings.ownerName);
  const homeCity = useRobotStore((s) => s.settings.homeCity);

  const updateName = useRobotStore((s) => s.updateName);
  const updateOwnerName = useRobotStore((s) => s.updateOwnerName);
  const updateHomeCity = useRobotStore((s) => s.updateHomeCity);
  const onChangeLanguage = useRobotStore((s) => s.changeLanguage);

  const robotNameField = useDraftTextField(robotName, updateName);
  const ownerNameField = useDraftTextField(ownerName, updateOwnerName);
  const homeCityField = useDraftTextField(homeCity, updateHomeCity);

  const labels = SETTINGS_LABELS[language].profile;

  const languageOptions = LANGUAGE_CHOICES.map((code) => ({
    code,
    label: labels.languageOptions[code],
    active: language === code,
  }));

  return {
    labels,
    robotNameField,
    ownerNameField,
    homeCityField,
    languageOptions,
    onChangeLanguage,
  };
}
