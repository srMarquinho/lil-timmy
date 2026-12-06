import { useState } from "react";
import { FACE_STYLES, FACE_STYLE_LABELS, getVoicePresetMeta } from "../robot/i18n.ts";
import { isQuotaExhaustedStatus } from "../robot/voice.ts";
import { useRobotStore } from "../store/useRobotStore.ts";

export function usePresenter() {
  const open = useRobotStore((s) => s.drawerOpen);
  const settings = useRobotStore((s) => s.settings);
  const availableSystemVoices = useRobotStore((s) => s.availableSystemVoices);
  const voiceStatus = useRobotStore((s) => s.voiceStatus);
  const cacheStats = useRobotStore((s) => s.cacheStats);
  const bleConnected = useRobotStore((s) => s.bleConnected);
  const cameraActive = useRobotStore((s) => s.cameraActive);
  const faceProfiles = useRobotStore((s) => s.faceProfiles);

  const attachVideo = useRobotStore((s) => s.attachVideo);
  const onClose = useRobotStore((s) => s.closeSettings);
  const onUpdateName = useRobotStore((s) => s.updateName);
  const onUpdateOwnerName = useRobotStore((s) => s.updateOwnerName);
  const onUpdateEyeColor = useRobotStore((s) => s.updateEyeColor);
  const onChangeFaceStyle = useRobotStore((s) => s.changeFaceStyle);
  const onChangeLanguage = useRobotStore((s) => s.changeLanguage);
  const onChangeVoice = useRobotStore((s) => s.selectVoice);
  const onChangeSystemVoice = useRobotStore((s) => s.changeSystemVoice);
  const onChangePitchBoost = useRobotStore((s) => s.changePitchBoost);
  const onToggleAiVoice = useRobotStore((s) => s.toggleAiVoice);
  const onRetryAiVoice = useRobotStore((s) => s.retryAiVoice);
  const clearVoiceCache = useRobotStore((s) => s.clearVoiceCache);
  const onUpdateApiKey = useRobotStore((s) => s.updateApiKey);
  const toggleCamera = useRobotStore((s) => s.toggleCamera);
  const enrollFace = useRobotStore((s) => s.enrollFace);
  const onDeleteFace = useRobotStore((s) => s.deleteFace);
  const toggleBle = useRobotStore((s) => s.toggleBle);
  const onSimEdge = useRobotStore((s) => s.simEdge);
  const onManualMove = useRobotStore((s) => s.manualMove);

  const [enrollName, setEnrollName] = useState("");
  const voicePresets = Object.keys(settings.voicePresets);
  const isPt = settings.language === "pt";
  const aiVoiceActive = settings.aiVoiceEnabled && Boolean(settings.geminiApiKey.trim());
  const pitchPercent = Math.round(settings.voicePitchBoost * 100);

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

  const showRetryAiVoice = Boolean(aiVoiceActive && isQuotaExhaustedStatus(voiceStatus));
  const showCacheSection = Boolean(cacheStats && (aiVoiceActive || cacheStats.count > 0));
  const cacheSummaryText = cacheStats
    ? isPt
      ? `Cache de voz: ${cacheStats.count}/${cacheStats.maxEntries} áudios (${(cacheStats.bytes / (1024 * 1024)).toFixed(2)} / ${(cacheStats.maxBytes / (1024 * 1024)).toFixed(0)} MB)`
      : `Saved voice cache: ${cacheStats.count}/${cacheStats.maxEntries} clips (${(cacheStats.bytes / (1024 * 1024)).toFixed(2)} / ${(cacheStats.maxBytes / (1024 * 1024)).toFixed(0)} MB)`
    : "";

  return {
    open,
    settings,
    enrollName,
    setEnrollName,
    aiVoiceActive,
    availableSystemVoices,
    voiceStatus,
    bleConnected,
    cameraActive,
    videoRef: attachVideo,
    faceProfiles,
    faceStyleOptions,
    voicePresetOptions,
    faceStyleLabel: isPt ? "Estilo do Rosto" : "Face Style",
    voicePresetLabel: isPt ? "Voz do Robô" : "Voice Preset",
    pitchLabel: isPt
      ? `Tom da Voz (${pitchPercent}%)`
      : `Voice Pitch (${pitchPercent}%)`,
    systemVoiceLabel: aiVoiceActive
      ? isPt
        ? "Voz Reserva do Navegador"
        : "Browser Fallback Voice"
      : isPt
        ? "Voz do Sistema"
        : "Speaker Voice",
    autoVoiceLabel: isPt ? "Automática" : "Auto",
    fallbackHint: isPt
      ? "Usada apenas se as Vozes Naturais de IA forem desativadas ou ficarem sem internet."
      : "Only used when AI Natural Voices is turned off or offline.",
    singleSystemVoiceHint: isPt
      ? "Dica: o navegador só mostrou 1 voz neste idioma. No Android/Chrome você pode baixar mais vozes nas configurações de texto para fala."
      : "Tip: your browser only reports 1 voice for this language right now. On Android/Chrome you can install extra system voices in Text-to-Speech settings.",
    aiVoiceCheckboxLabel: isPt
      ? "Vozes Naturais de IA (Gemini)"
      : "AI Natural Voices (Gemini)",
    aiVoiceHint: settings.geminiApiKey
      ? isPt
        ? "Usa vozes expressivas de desenho animado do Gemini (e volta pra voz do navegador se ficar sem internet)."
        : "Uses expressive cartoon & human Gemini voices (automatically falls back to your browser voice if offline)."
      : isPt
        ? "Adicione uma chave do Gemini abaixo para destravar vozes naturais super expressivas!"
        : "Add a Gemini API key below to unlock super expressive natural character voices!",
    activeEnginePrefix: isPt ? "Motor de voz ativo: " : "Active voice engine: ",
    showRetryAiVoice,
    retryAiVoiceLabel: isPt ? "Tentar Voz de IA" : "Try AI Voice Again",
    showCacheSection,
    cacheSummaryText,
    showClearCache: Boolean(cacheStats && cacheStats.count > 0),
    clearCacheLabel: isPt ? "Limpar Cache" : "Clear Cache",
    noFacesLabel: isPt ? "Nenhum rosto salvo ainda." : "No faces saved yet.",
    onClose,
    onUpdateName,
    onUpdateOwnerName,
    onUpdateEyeColor,
    onChangeFaceStyle,
    onChangeLanguage,
    onChangeVoice,
    onChangeSystemVoice,
    onChangePitchBoost,
    onToggleAiVoice,
    onRetryAiVoice,
    onClearVoiceCache: () => void clearVoiceCache(),
    onUpdateApiKey,
    onToggleCamera: () => void toggleCamera(),
    onEnrollFace: (name: string) => void enrollFace(name),
    onDeleteFace,
    onToggleBle: () => void toggleBle(),
    onSimEdge,
    onManualMove,
  };
}
