import { STRINGS, getVoicePresetMeta } from "../robot/i18n.ts";
import { useRobotStore } from "../store/useRobotStore.ts";
import type { Language } from "../types.ts";

// Clear ON/OFF label & tooltip so it's obvious when the mic is listening.
export function getMicButtonDisplay(isListening: boolean, language: Language) {
  const strings = STRINGS[language];
  return {
    label: isListening ? strings.micOn : strings.micOff,
    title: isListening ? strings.micOnTitle : strings.micOffTitle,
  };
}

export function usePresenter() {
  const robotName = useRobotStore((s) => s.settings.robotName);
  const voicePreset = useRobotStore((s) => s.settings.voicePreset);
  const language = useRobotStore((s) => s.settings.language);
  const bleConnected = useRobotStore((s) => s.bleConnected);
  const isListening = useRobotStore((s) => s.isListening);
  const currentPerson = useRobotStore((s) => s.currentPerson);
  const onToggleLanguage = useRobotStore((s) => s.toggleLanguage);
  const onToggleMic = useRobotStore((s) => s.toggleMic);
  const toggleBle = useRobotStore((s) => s.toggleBle);
  const onSimEdge = useRobotStore((s) => s.simEdge);
  const onOpenSettings = useRobotStore((s) => s.openSettings);

  const strings = STRINGS[language];
  const mode = bleConnected ? "BLE" : "SIM";
  const voiceMeta = getVoicePresetMeta(voicePreset);
  const voiceLabel = language === "pt" ? voiceMeta.pt : voiceMeta.en;
  const mic = getMicButtonDisplay(isListening, language);

  return {
    statusPillText: `${robotName} · ${mode} · ${voiceLabel}`,
    currentPerson,
    languageLabel: language === "pt" ? "PT" : "EN",
    isListening,
    micLabel: mic.label,
    micTitle: mic.title,
    bleConnected,
    bleLabel: bleConnected ? strings.connectedBody : strings.connectBody,
    edgeLabel: strings.edgeBtn,
    onToggleLanguage,
    onToggleMic,
    onToggleBle: () => void toggleBle(),
    onSimEdge,
    onOpenSettings,
  };
}
