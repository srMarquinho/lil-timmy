// Presenter for the Personality & Look card (names, eye colour, language, face style, voice preset).

import { FACE_STYLES, FACE_STYLE_LABELS, getVoicePresetMeta } from "../../robot/i18n.ts";
import { useRobotStore } from "../../store/useRobotStore.ts";
import { SETTINGS_LABELS } from "../../utils/uiLabels.ts";

export interface PersonalityCardProps {
  robotNameValue: string;
  ownerNameValue: string;
  onUpdateName: (nextValue: string) => void;
  onCommitName: () => void;
  onUpdateOwnerName: (nextValue: string) => void;
  onCommitOwnerName: () => void;
}

export function usePresenter(props: PersonalityCardProps) {
  const settings = useRobotStore((s) => s.settings);
  const onUpdateEyeColor = useRobotStore((s) => s.updateEyeColor);
  const onChangeFaceStyle = useRobotStore((s) => s.changeFaceStyle);
  const onChangeLanguage = useRobotStore((s) => s.changeLanguage);
  const onChangeVoice = useRobotStore((s) => s.selectVoice);

  const isPt = settings.language === "pt";
  const labels = SETTINGS_LABELS[settings.language];
  const voicePresets = Object.keys(settings.voicePresets);

  const faceStyleOptions = FACE_STYLES.map((style) => ({
    value: style,
    label: FACE_STYLE_LABELS[settings.language][style],
  }));

  const voicePresetOptions = voicePresets.map((preset) => {
    const meta = getVoicePresetMeta(preset);
    const label = isPt ? meta.pt : meta.en;
    return {
      value: preset,
      label: `${meta.emoji} ${label}`,
    };
  });

  return {
    ...props,
    settings,
    faceStyleOptions,
    voicePresetOptions,
    faceStyleLabel: labels.faceStyleLabel,
    voicePresetLabel: labels.voicePresetLabel,
    onUpdateEyeColor,
    onChangeFaceStyle,
    onChangeLanguage,
    onChangeVoice,
  };
}
