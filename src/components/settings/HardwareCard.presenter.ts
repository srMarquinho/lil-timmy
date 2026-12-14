// Presenter for the Hardware card (Bluetooth LE body link, microphone, front camera, and cliff/wall tests).

import { useRobotStore } from "../../store/useRobotStore.ts";
import { SETTINGS_LABELS } from "../../utils/settingsLabels.ts";
import { getMicButtonDisplay } from "../../utils/voiceDisplay.ts";

export function usePresenter() {
  const language = useRobotStore((s) => s.settings.language);
  const robotName = useRobotStore((s) => s.settings.robotName);
  const bleConnected = useRobotStore((s) => s.bleConnected);
  const isListening = useRobotStore((s) => s.isListening);
  const cameraActive = useRobotStore((s) => s.cameraActive);

  const toggleBle = useRobotStore((s) => s.toggleBle);
  const onToggleMic = useRobotStore((s) => s.toggleMic);
  const toggleCamera = useRobotStore((s) => s.toggleCamera);
  const onSimEdge = useRobotStore((s) => s.simEdge);
  const onSimBump = useRobotStore((s) => s.simBump);

  const labels = SETTINGS_LABELS[language].hardware;
  const mic = getMicButtonDisplay(isListening, language, robotName);
  const camera = {
    label: cameraActive ? labels.cameraOn : labels.cameraOff,
    title: cameraActive ? labels.cameraOnTitle : labels.cameraOffTitle,
  };

  return {
    labels,
    bleConnected,
    bleButtonLabel: bleConnected ? labels.bodyConnected : labels.connectBody,
    isListening,
    mic,
    cameraActive,
    camera,
    onToggleBle: () => void toggleBle(),
    onToggleMic,
    onToggleCamera: () => void toggleCamera(),
    onSimEdge,
    onSimBump,
  };
}
