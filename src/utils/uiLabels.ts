// Bilingual UI label and prompt lookup objects for presenters and store slices.

import type { BleErrorKind } from "../robot/ble.ts";
import type { MicErrorKind } from "../robot/ears.ts";
import type { Language, ScreenAlwaysOnOption } from "../types.ts";

export interface SettingsLabels {
  quickControlsTitle: string;
  standbyButtonLabel: string;
  standbyButtonTitle: string;
  screenPowerTitle: string;
  screenAlwaysOnLabel: string;
  screenAlwaysOnHint: string;
  faceStyleLabel: string;
  voicePresetLabel: string;
  systemVoiceLabel: string;
  autoVoiceLabel: string;
  fallbackHintActive: string;
  fallbackHintPrimary: string;
  testBrowserVoiceLabel: string;
  singleSystemVoiceHint: string;
  aiVoiceCheckboxLabel: string;
  aiVoiceHintWithKey: string;
  aiVoiceHintNoKey: string;
  activeEnginePrefix: string;
  retryAiVoiceLabel: string;
  clearCacheLabel: string;
  noFacesLabel: string;
}

export const SETTINGS_LABELS: Record<Language, SettingsLabels> = {
  en: {
    quickControlsTitle: "Quick Controls",
    standbyButtonLabel: "Standby Mode",
    standbyButtonTitle: "Test standby mode (quietly munching doughnuts)",
    screenPowerTitle: "Screen & Battery",
    screenAlwaysOnLabel: "Keep Screen Awake",
    screenAlwaysOnHint:
      "Stops always-on automatically after this much inactivity to save battery.",
    faceStyleLabel: "Face Style",
    voicePresetLabel: "Character Voice Preset",
    systemVoiceLabel: "System Speaker Voice",
    autoVoiceLabel: "Auto",
    fallbackHintActive: "Used automatically if AI Voice goes offline or hits quota.",
    fallbackHintPrimary: "Currently the active voice (AI Voice is turned off or has no API key).",
    testBrowserVoiceLabel: "Test Browser Voice",
    singleSystemVoiceHint:
      "Tip: your browser only reports 1 voice for this language right now. On Android/Chrome you can install extra system voices in Text-to-Speech settings.",
    aiVoiceCheckboxLabel: "Use AI Natural Voices (Gemini)",
    aiVoiceHintWithKey:
      "Uses expressive cartoon Gemini voices (with offline cache for instant replay).",
    aiVoiceHintNoKey:
      "Add a Gemini API key below to unlock super expressive natural character voices!",
    activeEnginePrefix: "Last engine used: ",
    retryAiVoiceLabel: "Try AI Voice Again",
    clearCacheLabel: "Clear Cache",
    noFacesLabel: "No faces saved yet.",
  },
  pt: {
    quickControlsTitle: "Controles Rápidos",
    standbyButtonLabel: "Modo Espera",
    standbyButtonTitle: "Testar modo de espera (comendo rosquinhas em silêncio)",
    screenPowerTitle: "Tela e Bateria",
    screenAlwaysOnLabel: "Manter Tela Ligada",
    screenAlwaysOnHint:
      "Desliga a tela sempre ligada automaticamente após esse tempo sem uso para economizar bateria.",
    faceStyleLabel: "Estilo do Rosto",
    voicePresetLabel: "Personagem de Voz",
    systemVoiceLabel: "Voz do Sistema",
    autoVoiceLabel: "Automática",
    fallbackHintActive: "Usada automaticamente se a Voz de IA ficar sem internet ou atingir o limite.",
    fallbackHintPrimary: "Voz principal no momento (a Voz de IA está desativada ou sem chave).",
    testBrowserVoiceLabel: "Testar Voz do Navegador",
    singleSystemVoiceHint:
      "Dica: o navegador só mostrou 1 voz neste idioma. No Android/Chrome você pode baixar mais vozes nas configurações de texto para fala.",
    aiVoiceCheckboxLabel: "Usar Vozes Naturais de IA (Gemini)",
    aiVoiceHintWithKey:
      "Usa vozes expressivas de desenho animado do Gemini (com cache offline para repetir instantaneamente).",
    aiVoiceHintNoKey:
      "Adicione uma chave do Gemini abaixo para destravar vozes naturais super expressivas!",
    activeEnginePrefix: "Último motor usado: ",
    retryAiVoiceLabel: "Tentar Voz de IA",
    clearCacheLabel: "Limpar Cache",
    noFacesLabel: "Nenhum rosto salvo ainda.",
  },
};

export const SCREEN_ALWAYS_ON_LABELS: Record<Language, Record<ScreenAlwaysOnOption, string>> = {
  en: {
    0: "Off (phone default)",
    5: "5 minutes",
    15: "15 minutes",
    30: "30 minutes",
    60: "1 hour",
    120: "2 hours",
    always: "Always on (no limit)",
  },
  pt: {
    0: "Desligado (padrão do celular)",
    5: "5 minutos",
    15: "15 minutos",
    30: "30 minutos",
    60: "1 hora",
    120: "2 horas",
    always: "Sempre ligada (sem limite)",
  },
};

export const SCREEN_ALWAYS_ON_BY_VALUE: Record<string, ScreenAlwaysOnOption> = {
  "0": 0,
  "5": 5,
  "15": 15,
  "30": 30,
  "60": 60,
  "120": 120,
  always: "always",
};

export interface ChatBarLabels {
  danceTitle: string;
  jokeTitle: string;
  facesAriaLabel: string;
  voicesAriaLabel: string;
  facesTitle: string;
  voicesTitle: string;
  randomTitle: string;
  randomLabel: string;
}

export const CHAT_BAR_LABELS: Record<Language, ChatBarLabels> = {
  en: {
    danceTitle: "Dance",
    jokeTitle: "Joke",
    facesAriaLabel: "Face expressions",
    voicesAriaLabel: "Robot voices",
    facesTitle: "Faces",
    voicesTitle: "Voices",
    randomTitle: "Random",
    randomLabel: "random",
  },
  pt: {
    danceTitle: "Dançar",
    jokeTitle: "Piada",
    facesAriaLabel: "Expressões do rosto",
    voicesAriaLabel: "Vozes do robô",
    facesTitle: "Caras",
    voicesTitle: "Vozes",
    randomTitle: "Aleatório",
    randomLabel: "aleatório",
  },
};

export type QuickChipKind = "dance" | "joke";

export const QUICK_CHIP_PROMPTS: Record<Language, Record<QuickChipKind, string>> = {
  en: {
    dance: "dance",
    joke: "tell me a joke",
  },
  pt: {
    dance: "dança",
    joke: "conta uma piada",
  },
};

export const BLE_ERROR_STRING_KEY: Record<
  BleErrorKind,
  "bleCancelled" | "bleUnsupported" | "bleFailed"
> = {
  cancelled: "bleCancelled",
  unsupported: "bleUnsupported",
  failed: "bleFailed",
};

export const MIC_ERROR_STRING_KEY: Record<
  MicErrorKind,
  "micNotAllowed" | "micNoDevice" | "micNetwork" | "micFailed"
> = {
  "not-allowed": "micNotAllowed",
  "no-mic": "micNoDevice",
  network: "micNetwork",
  unknown: "micFailed",
};
