import { useState, type FormEvent } from "react";
import { EXPRESSIONS, EXPRESSION_META, STRINGS, getVoicePresetMeta, pickRandom } from "../robot/i18n.ts";
import { useRobotStore } from "../store/useRobotStore.ts";

export function usePresenter() {
  const language = useRobotStore((s) => s.settings.language);
  const voicePreset = useRobotStore((s) => s.settings.voicePreset);
  const voicePresetsMap = useRobotStore((s) => s.settings.voicePresets);
  const expression = useRobotStore((s) => s.expression);
  const voiceStatus = useRobotStore((s) => s.voiceStatus);
  const voiceState = useRobotStore((s) => s.voiceState);
  const speechText = useRobotStore((s) => s.speechText);
  const submitText = useRobotStore((s) => s.submitText);
  const onSelectExpression = useRobotStore((s) => s.selectExpression);
  const onSelectVoice = useRobotStore((s) => s.selectVoice);
  const onQuickChip = useRobotStore((s) => s.quickChip);

  const [draft, setDraft] = useState("");
  const [openTray, setOpenTray] = useState<"faces" | "voices" | null>(null);
  const voicePresets = Object.keys(voicePresetsMap);
  const strings = STRINGS[language];
  const isPt = language === "pt";

  const handleSubmit = (ev: FormEvent) => {
    ev.preventDefault();
    const clean = draft.trim();
    if (!clean) return;
    setDraft("");
    void submitText(clean);
  };

  const handleRandomExpression = () => {
    const others = EXPRESSIONS.filter((e) => e !== expression);
    onSelectExpression(others.length > 0 ? pickRandom(others) : "happy");
  };

  const handleRandomVoice = () => {
    const others = voicePresets.filter((p) => p !== voicePreset);
    onSelectVoice(others.length > 0 ? pickRandom(others) : voicePreset);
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
      label: isPt ? meta.pt : meta.en,
      active: expression === exp,
    };
  });

  const voiceItems = voicePresets.map((preset) => {
    const meta = getVoicePresetMeta(preset);
    return {
      key: preset,
      emoji: meta.emoji,
      label: isPt ? meta.pt : meta.en,
      active: voicePreset === preset,
    };
  });

  const voiceStatusKind =
    voiceState.source === "browser-fallback"
      ? "fallback"
      : voiceState.source === "ai-cache"
        ? "cache"
        : voiceState.source === "ai-live"
          ? "ai"
          : "browser";

  return {
    draft,
    setDraft,
    openTray,
    voiceStatus,
    voiceStatusKind,
    speechText,
    placeholder: strings.placeholder,
    sendLabel: strings.send,
    facesAriaLabel: isPt ? "Expressões do rosto" : "Face expressions",
    voicesAriaLabel: isPt ? "Vozes do robô" : "Robot voices",
    facesTitle: isPt ? "Caras" : "Faces",
    voicesTitle: isPt ? "Vozes" : "Voices",
    randomTitle: isPt ? "Aleatório" : "Random",
    randomLabel: isPt ? "aleatório" : "random",
    expressionItems,
    voiceItems,
    handleSubmit,
    handleRandomExpression,
    handleRandomVoice,
    toggleFacesTray,
    toggleVoicesTray,
    onSelectExpression,
    onSelectVoice,
    onQuickChip,
  };
}
