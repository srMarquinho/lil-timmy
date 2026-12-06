import { useState } from "react";
import { FACE_STYLES, FACE_STYLE_LABELS, getVoicePresetMeta } from "../robot/i18n.ts";
import { isQuotaExhaustedStatus, isVoiceQuotaExhausted } from "../robot/voice.ts";
import { useRobotStore } from "../store/useRobotStore.ts";

export function usePresenter() {
  const open = useRobotStore((s) => s.drawerOpen);
  const settings = useRobotStore((s) => s.settings);
  const availableSystemVoices = useRobotStore((s) => s.availableSystemVoices);
  const voiceStatus = useRobotStore((s) => s.voiceStatus);
  const voiceState = useRobotStore((s) => s.voiceState);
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
  const onChangeBrowserPitchBoost = useRobotStore((s) => s.changeBrowserPitchBoost);
  const onTestBrowserFallbackVoice = useRobotStore((s) => s.testBrowserFallbackVoice);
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
  const hasApiKey = Boolean(settings.geminiApiKey.trim());
  const aiVoiceActive = settings.aiVoiceEnabled && hasApiKey;
  const aiPitchPercent = Math.round(settings.voicePitchBoost * 100);
  const browserPitchPercent = Math.round(settings.browserPitchBoost * 100);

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

  const isQuotaBlocked =
    isVoiceQuotaExhausted(voiceState) || isQuotaExhaustedStatus(voiceStatus);
  const showRetryAiVoice = Boolean(aiVoiceActive && isQuotaBlocked);
  const showCacheSection = Boolean(cacheStats && (aiVoiceActive || cacheStats.count > 0));
  const cacheSummaryText = cacheStats
    ? isPt
      ? `Cache de voz: ${cacheStats.count}/${cacheStats.maxEntries} áudios (${(cacheStats.bytes / (1024 * 1024)).toFixed(2)} / ${(cacheStats.maxBytes / (1024 * 1024)).toFixed(0)} MB)`
      : `Saved voice cache: ${cacheStats.count}/${cacheStats.maxEntries} clips (${(cacheStats.bytes / (1024 * 1024)).toFixed(2)} / ${(cacheStats.maxBytes / (1024 * 1024)).toFixed(0)} MB)`
    : "";

  const aiSectionTitle = isPt ? "Voz de IA (Gemini)" : "AI Voice (Gemini)";
  const browserSectionTitle = aiVoiceActive
    ? isPt
      ? "Voz Reserva do Navegador"
      : "Browser Fallback Voice"
    : isPt
      ? "Voz do Navegador (Ativa)"
      : "Browser Voice (Active)";

  const voiceStatusKind =
    voiceState.source === "browser-fallback"
      ? "fallback"
      : voiceState.source === "ai-cache"
        ? "cache"
        : voiceState.source === "ai-live"
          ? "ai"
          : "browser";

  return {
    open,
    settings,
    enrollName,
    setEnrollName,
    aiVoiceActive,
    availableSystemVoices,
    voiceStatus,
    voiceStatusKind,
    bleConnected,
    cameraActive,
    videoRef: attachVideo,
    faceProfiles,
    faceStyleOptions,
    voicePresetOptions,
    faceStyleLabel: isPt ? "Estilo do Rosto" : "Face Style",
    aiSectionTitle,
    browserSectionTitle,
    voicePresetLabel: isPt ? "Personagem de Voz" : "Character Voice Preset",
    aiPitchLabel: isPt
      ? `Tom da Voz IA (${aiPitchPercent}%)`
      : `AI Voice Pitch (${aiPitchPercent}%)`,
    browserPitchLabel: isPt
      ? `Tom da Voz do Navegador (${browserPitchPercent}%)`
      : `Browser Voice Pitch (${browserPitchPercent}%)`,
    systemVoiceLabel: isPt ? "Voz do Sistema" : "System Speaker Voice",
    autoVoiceLabel: isPt ? "Automática" : "Auto",
    fallbackHint: aiVoiceActive
      ? isPt
        ? "Usada automaticamente se a Voz de IA ficar sem internet ou atingir o limite."
        : "Used automatically if AI Voice goes offline or hits quota."
      : isPt
        ? "Voz principal no momento (a Voz de IA está desativada ou sem chave)."
        : "Currently the active voice (AI Voice is turned off or has no API key).",
    testBrowserVoiceLabel: isPt
      ? "Testar Voz do Navegador"
      : "Test Browser Voice",
    singleSystemVoiceHint: isPt
      ? "Dica: o navegador só mostrou 1 voz neste idioma. No Android/Chrome você pode baixar mais vozes nas configurações de texto para fala."
      : "Tip: your browser only reports 1 voice for this language right now. On Android/Chrome you can install extra system voices in Text-to-Speech settings.",
    aiVoiceCheckboxLabel: isPt
      ? "Usar Vozes Naturais de IA (Gemini)"
      : "Use AI Natural Voices (Gemini)",
    aiVoiceHint: hasApiKey
      ? isPt
        ? "Usa vozes expressivas de desenho animado do Gemini (com cache offline para repetir instantaneamente)."
        : "Uses expressive cartoon Gemini voices (with offline cache for instant replay)."
      : isPt
        ? "Adicione uma chave do Gemini abaixo para destravar vozes naturais super expressivas!"
        : "Add a Gemini API key below to unlock super expressive natural character voices!",
    activeEnginePrefix: isPt ? "Último motor usado: " : "Last engine used: ",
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
    onChangeBrowserPitchBoost,
    onTestBrowserFallbackVoice,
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
