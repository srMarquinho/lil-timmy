// Presenter for the see-through Gaming Remote overlay:
// virtual hold-to-drive thumbstick, BLE tank link, mic/standby/edge controls,
// and Faces/Voices trays.

import { useCallback, useRef, useState, type PointerEvent } from "react";
import { useEscapeKey } from "../hooks/useEscapeKey.ts";
import { useHoldToDrive } from "../hooks/useHoldToDrive.ts";
import {
  EXPRESSIONS,
  EXPRESSION_META,
  getVoicePresetMeta,
  pickRandom,
} from "../robot/i18n.ts";
import { useRobotStore } from "../store/useRobotStore.ts";
import { resolveJoystickInput } from "../utils/joystick.ts";
import { REMOTE_LABELS } from "../utils/remoteLabels.ts";
import {
  getMicButtonDisplay,
  getVoiceBadgeDisplay,
  isAiVoiceActive,
} from "../utils/voiceDisplay.ts";

export function usePresenter() {
  const open = useRobotStore((s) => s.remoteOpen);
  const language = useRobotStore((s) => s.settings.language);
  const robotName = useRobotStore((s) => s.settings.robotName);
  const aiVoiceEnabled = useRobotStore((s) => s.settings.aiVoiceEnabled);
  const geminiApiKey = useRobotStore((s) => s.settings.geminiApiKey);
  const voicePreset = useRobotStore((s) => s.settings.voicePreset);
  const voicePresetsMap = useRobotStore((s) => s.settings.voicePresets);
  const expression = useRobotStore((s) => s.expression);
  const voiceState = useRobotStore((s) => s.voiceState);
  const isListening = useRobotStore((s) => s.isListening);
  const bleConnected = useRobotStore((s) => s.bleConnected);

  const onClose = useRobotStore((s) => s.closeRemote);
  const onToggleMic = useRobotStore((s) => s.toggleMic);
  const onEnterStandby = useRobotStore((s) => s.enterStandby);
  const onQuickChip = useRobotStore((s) => s.quickChip);
  const onSelectExpression = useRobotStore((s) => s.selectExpression);
  const onChangeVoice = useRobotStore((s) => s.selectVoice);
  const toggleBle = useRobotStore((s) => s.toggleBle);
  const onSimEdge = useRobotStore((s) => s.simEdge);
  const onManualMove = useRobotStore((s) => s.manualMove);

  const [openTray, setOpenTray] = useState<"faces" | "voices" | null>(null);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const [isDraggingStick, setIsDraggingStick] = useState(false);
  const stickPointerIdRef = useRef<number | null>(null);

  const { activeDirection, setDirection, stop } = useHoldToDrive({
    enabled: open,
    onMove: onManualMove,
  });

  const handleClose = useCallback(() => {
    stop();
    setKnobOffset({ x: 0, y: 0 });
    setIsDraggingStick(false);
    stickPointerIdRef.current = null;
    setOpenTray(null);
    onClose();
  }, [onClose, stop]);

  useEscapeKey(open, handleClose);

  const updateStickFromEvent = useCallback(
    (ev: PointerEvent<HTMLDivElement>) => {
      const rect = ev.currentTarget.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const maxRadius = rect.width * 0.34;
      const reading = resolveJoystickInput(
        ev.clientX - centerX,
        ev.clientY - centerY,
        maxRadius
      );
      setKnobOffset({ x: reading.knobX, y: reading.knobY });
      setDirection(reading.direction);
    },
    [setDirection]
  );

  const onStickPointerDown = useCallback(
    (ev: PointerEvent<HTMLDivElement>) => {
      if (stickPointerIdRef.current !== null) return;
      stickPointerIdRef.current = ev.pointerId;
      setIsDraggingStick(true);
      try {
        ev.currentTarget.setPointerCapture(ev.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable (e.g. synthetic test events)
      }
      updateStickFromEvent(ev);
    },
    [updateStickFromEvent]
  );

  const onStickPointerMove = useCallback(
    (ev: PointerEvent<HTMLDivElement>) => {
      if (stickPointerIdRef.current !== ev.pointerId) return;
      updateStickFromEvent(ev);
    },
    [updateStickFromEvent]
  );

  const releaseStick = useCallback(
    (ev: PointerEvent<HTMLDivElement>) => {
      if (stickPointerIdRef.current !== ev.pointerId) return;
      stickPointerIdRef.current = null;
      setIsDraggingStick(false);
      setKnobOffset({ x: 0, y: 0 });
      setDirection(null);
    },
    [setDirection]
  );

  const labels = REMOTE_LABELS[language];
  const voicePresets = Object.keys(voicePresetsMap);
  const aiVoiceActive = isAiVoiceActive({ aiVoiceEnabled, geminiApiKey });
  const voiceBadge = getVoiceBadgeDisplay(voiceState, aiVoiceActive, language);
  const mic = getMicButtonDisplay(isListening, language, robotName);

  const handleRandomExpression = () => {
    const others = EXPRESSIONS.filter((e) => e !== expression);
    onSelectExpression(others.length > 0 ? pickRandom(others) : "happy");
  };

  const handleRandomVoice = () => {
    const others = voicePresets.filter((p) => p !== voicePreset);
    onChangeVoice(others.length > 0 ? pickRandom(others) : voicePreset);
  };

  const toggleFacesTray = () => {
    setOpenTray((prev) => (prev === "faces" ? null : "faces"));
  };

  const toggleVoicesTray = () => {
    setOpenTray((prev) => (prev === "voices" ? null : "voices"));
  };

  const expressionItems = EXPRESSIONS.map((exp) => {
    const meta = EXPRESSION_META[exp];
    return {
      key: exp,
      emoji: meta.emoji,
      label: meta[language],
      active: expression === exp,
    };
  });

  const voiceItems = voicePresets.map((preset) => {
    const meta = getVoicePresetMeta(preset);
    return {
      key: preset,
      emoji: meta.emoji,
      label: meta[language],
      active: voicePreset === preset,
    };
  });

  return {
    open,
    openTray,
    labels,
    voiceBadge,
    isListening,
    mic,
    bleConnected,
    bleButtonLabel: bleConnected ? labels.disconnect : labels.connect,
    activeDirection,
    activeDirectionLabel: activeDirection ? labels.directions[activeDirection] : null,
    knobOffset,
    isDraggingStick,
    expressionItems,
    voiceItems,
    onClose: handleClose,
    onToggleBle: () => void toggleBle(),
    onToggleMic,
    onEnterStandby,
    onSimEdge,
    onQuickChip,
    onSelectExpression,
    onChangeVoice,
    handleRandomExpression,
    handleRandomVoice,
    toggleFacesTray,
    toggleVoicesTray,
    onStickPointerDown,
    onStickPointerMove,
    onStickPointerUp: releaseStick,
  };
}
