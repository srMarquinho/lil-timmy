// Bilingual (EN + PT-BR) label lookup for every section of the Settings sheet.
// Keeping all settings copy here ensures nothing is left English-only in JSX.

import type { Language } from "../types.ts";
import type { SettingsTabId } from "./settingsTabs.ts";

export interface SettingsLabels {
  sheet: {
    title: string;
    close: string;
  };
  tabs: Record<SettingsTabId, string>;
  look: {
    title: string;
    robotName: string;
    ownerName: string;
    eyeColour: string;
    language: string;
    faceStyle: string;
    languageOptions: Record<Language, string>;
  };
  voice: {
    aiCheckbox: string;
    aiHintWithKey: string;
    aiHintNoKey: string;
    aiPitch: (pct: number) => string;
    browserPitch: (pct: number) => string;
    activeEnginePrefix: string;
    retryAi: string;
    clearCache: string;
    cacheSummary: (
      count: number,
      maxEntries: number,
      usedMb: string,
      maxMb: string
    ) => string;
    systemVoice: string;
    autoVoice: string;
    fallbackHintActive: string;
    fallbackHintPrimary: string;
    testBrowserVoice: string;
    singleSystemVoiceHint: string;
  };
  brain: {
    title: string;
    hint: string;
    apiKeyLabel: string;
    apiKeyPlaceholder: string;
    clearKey: string;
  };
  faces: {
    title: string;
    hint: string;
    startCamera: string;
    stopCamera: string;
    enrolPlaceholder: (example: string) => string;
    saveFace: string;
    noFaces: string;
    deleteFace: (name: string) => string;
  };
  hardware: {
    title: string;
    hint: string;
    connectBody: string;
    bodyConnected: string;
    cameraOn: string;
    cameraOff: string;
    cameraOnTitle: string;
    cameraOffTitle: string;
  };
  screen: {
    title: string;
    alwaysOnLabel: string;
    alwaysOnHint: string;
  };
}

export const SETTINGS_LABELS: Record<Language, SettingsLabels> = {
  en: {
    sheet: {
      title: "Robot Settings",
      close: "Close Settings",
    },
    tabs: {
      look: "Look",
      voice: "Voice",
      brain: "Brain",
      faces: "Faces",
      hardware: "Hardware",
    },
    look: {
      title: "Personality & Look",
      robotName: "Robot Name",
      ownerName: "Owner Name",
      eyeColour: "Eye Colour",
      language: "Language",
      faceStyle: "Face Style",
      languageOptions: {
        en: "English",
        pt: "Português (BR)",
      },
    },
    voice: {
      aiCheckbox: "Use AI Natural Voices (Gemini)",
      aiHintWithKey:
        "Uses expressive cartoon Gemini voices (with offline cache for instant replay).",
      aiHintNoKey:
        "Add a Gemini API key in the Brain tab to unlock super expressive natural character voices!",
      aiPitch: (pct) => `AI Voice Pitch (${pct}%)`,
      browserPitch: (pct) => `Browser Voice Pitch (${pct}%)`,
      activeEnginePrefix: "Last engine used: ",
      retryAi: "Try AI Voice Again",
      clearCache: "Clear Cache",
      cacheSummary: (count, maxEntries, usedMb, maxMb) =>
        `Saved voice cache: ${count}/${maxEntries} clips (${usedMb} / ${maxMb} MB)`,
      systemVoice: "System Speaker Voice",
      autoVoice: "Auto",
      fallbackHintActive: "Used automatically if AI Voice goes offline or hits quota.",
      fallbackHintPrimary:
        "Currently the active voice (AI Voice is turned off or has no API key).",
      testBrowserVoice: "Test Browser Voice",
      singleSystemVoiceHint:
        "Tip: your browser only reports 1 voice for this language right now. On Android/Chrome you can install extra system voices in Text-to-Speech settings.",
    },
    brain: {
      title: "AI Brain (Private on This Device)",
      hint: "Stored only in this browser on this phone — never uploaded to GitHub! Leave blank for the built-in offline buddy.",
      apiKeyLabel: "Gemini API Key",
      apiKeyPlaceholder: "AIza...",
      clearKey: "Clear Key",
    },
    faces: {
      title: "Family Faces (Private on This Device)",
      hint: "Uses the robot's front camera. Photos stay privately inside this robot only!",
      startCamera: "Start Camera",
      stopCamera: "Stop Camera",
      enrolPlaceholder: (example) => `Name (e.g. ${example})`,
      saveFace: "Save Face",
      noFaces: "No faces saved yet.",
      deleteFace: (name) => `Delete ${name}`,
    },
    hardware: {
      title: "Body, Mic & Camera",
      hint: "Pair the robot body over Bluetooth and switch the microphone or front camera on and off.",
      connectBody: "Connect Body",
      bodyConnected: "Body Connected",
      cameraOn: "Camera On",
      cameraOff: "Camera Off",
      cameraOnTitle: "Camera is on for private face recognition — tap to turn off",
      cameraOffTitle: "Camera is off — tap to turn on",
    },
    screen: {
      title: "Screen & Battery",
      alwaysOnLabel: "Keep Screen Awake",
      alwaysOnHint:
        "Stops always-on automatically after this much inactivity to save battery.",
    },
  },
  pt: {
    sheet: {
      title: "Configurações do Robô",
      close: "Fechar Configurações",
    },
    tabs: {
      look: "Visual",
      voice: "Voz",
      brain: "Cérebro",
      faces: "Rostos",
      hardware: "Hardware",
    },
    look: {
      title: "Personalidade e Visual",
      robotName: "Nome do Robô",
      ownerName: "Nome do Dono",
      eyeColour: "Cor dos Olhos",
      language: "Idioma",
      faceStyle: "Estilo do Rosto",
      languageOptions: {
        en: "English",
        pt: "Português (BR)",
      },
    },
    voice: {
      aiCheckbox: "Usar Vozes Naturais de IA (Gemini)",
      aiHintWithKey:
        "Usa vozes expressivas de desenho animado do Gemini (com cache offline para repetir instantaneamente).",
      aiHintNoKey:
        "Adicione uma chave do Gemini na aba Cérebro para destravar vozes naturais super expressivas!",
      aiPitch: (pct) => `Tom da Voz IA (${pct}%)`,
      browserPitch: (pct) => `Tom da Voz do Navegador (${pct}%)`,
      activeEnginePrefix: "Último motor usado: ",
      retryAi: "Tentar Voz de IA",
      clearCache: "Limpar Cache",
      cacheSummary: (count, maxEntries, usedMb, maxMb) =>
        `Cache de voz: ${count}/${maxEntries} áudios (${usedMb} / ${maxMb} MB)`,
      systemVoice: "Voz do Sistema",
      autoVoice: "Automática",
      fallbackHintActive:
        "Usada automaticamente se a Voz de IA ficar sem internet ou atingir o limite.",
      fallbackHintPrimary:
        "Voz principal no momento (a Voz de IA está desativada ou sem chave).",
      testBrowserVoice: "Testar Voz do Navegador",
      singleSystemVoiceHint:
        "Dica: o navegador só mostrou 1 voz neste idioma. No Android/Chrome você pode baixar mais vozes nas configurações de texto para fala.",
    },
    brain: {
      title: "Cérebro de IA (Privado neste Aparelho)",
      hint: "Fica salvo só neste navegador neste celular — nunca vai para o GitHub! Deixe em branco para o modo offline.",
      apiKeyLabel: "Chave da API Gemini",
      apiKeyPlaceholder: "AIza...",
      clearKey: "Limpar Chave",
    },
    faces: {
      title: "Rostos da Família (Privado neste Aparelho)",
      hint: "Usa a câmera frontal do robô. As fotos ficam guardadas só dentro deste robô!",
      startCamera: "Ligar Câmera",
      stopCamera: "Parar Câmera",
      enrolPlaceholder: (example) => `Nome (ex.: ${example})`,
      saveFace: "Salvar Rosto",
      noFaces: "Nenhum rosto salvo ainda.",
      deleteFace: (name) => `Remover ${name}`,
    },
    hardware: {
      title: "Corpo, Microfone e Câmera",
      hint: "Conecte o corpo do robô por Bluetooth e ligue ou desligue o microfone e a câmera frontal.",
      connectBody: "Conectar Corpo",
      bodyConnected: "Corpo Conectado",
      cameraOn: "Câmera Ligada",
      cameraOff: "Câmera Desligada",
      cameraOnTitle: "Câmera ligada para reconhecer rostos — toque para desligar",
      cameraOffTitle: "Câmera desligada — toque para ligar",
    },
    screen: {
      title: "Tela e Bateria",
      alwaysOnLabel: "Manter Tela Ligada",
      alwaysOnHint:
        "Desliga a tela sempre ligada automaticamente após esse tempo sem uso para economizar bateria.",
    },
  },
};
