// Presenter for the Look tab card (names, eye colour, language & face style).

import { useDraftTextField } from "../../hooks/useDraftTextField.ts";
import { FACE_STYLES, FACE_STYLE_LABELS } from "../../robot/i18n.ts";
import { useRobotStore } from "../../store/useRobotStore.ts";
import type { Language } from "../../types.ts";
import { SETTINGS_LABELS } from "../../utils/settingsLabels.ts";

const LANGUAGE_CHOICES: readonly Language[] = ["en", "pt"];

export function usePresenter() {
  const language = useRobotStore((s) => s.settings.language);
  const robotName = useRobotStore((s) => s.settings.robotName);
  const ownerName = useRobotStore((s) => s.settings.ownerName);
  const eyeColor = useRobotStore((s) => s.settings.eyeColor);
  const faceStyle = useRobotStore((s) => s.settings.faceStyle);

  const updateName = useRobotStore((s) => s.updateName);
  const updateOwnerName = useRobotStore((s) => s.updateOwnerName);
  const onUpdateEyeColor = useRobotStore((s) => s.updateEyeColor);
  const onChangeFaceStyle = useRobotStore((s) => s.changeFaceStyle);
  const onChangeLanguage = useRobotStore((s) => s.changeLanguage);

  const robotNameField = useDraftTextField(robotName, updateName);
  const ownerNameField = useDraftTextField(ownerName, updateOwnerName);

  const labels = SETTINGS_LABELS[language].look;

  const faceStyleOptions = FACE_STYLES.map((style) => ({
    value: style,
    label: FACE_STYLE_LABELS[language][style],
  }));

  const languageOptions = LANGUAGE_CHOICES.map((code) => ({
    code,
    label: labels.languageOptions[code],
    active: language === code,
  }));

  return {
    labels,
    robotNameField,
    ownerNameField,
    eyeColor,
    faceStyle,
    faceStyleOptions,
    languageOptions,
    onUpdateEyeColor,
    onChangeFaceStyle,
    onChangeLanguage,
  };
}
