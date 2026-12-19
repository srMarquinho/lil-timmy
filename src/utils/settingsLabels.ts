// Bilingual (EN + PT-BR) label lookup for every section of the Settings sheet.
// Keeping all settings copy here ensures nothing is left English-only in JSX.

import type { BrainFallbackReason, Language } from "../types.ts";
import type { SettingsTabId } from "./settingsTabs.ts";

export interface SettingsLabels {
  sheet: {
    title: string;
    close: string;
  };
  tabs: Record<SettingsTabId, string>;
  profile: {
    title: string;
    robotName: string;
    ownerName: string;
    homeCity: string;
    homeCityPlaceholder: string;
    homeCityHint: string;
    language: string;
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
    hint: string;
    apiKeyLabel: string;
    apiKeyPlaceholder: string;
    aiCheckbox: string;
    aiHintWithKey: string;
    aiHintNoKey: string;
    retryAi: string;
    testAiKey: string;
    testingAiKey: string;
    testAiKeyOk: string;
    testAiKeyFail: Record<BrainFallbackReason, (cooldown: string) => string>;
    offlineHintFallback: string;
    offlineHintActive: string;
    offlineAbilities: string;
    testOfflineBrain: string;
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
    testEdge: string;
    testEdgeTitle: string;
    testWall: string;
    testWallTitle: string;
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
      hardware: "Hardware",
      profile: "Profile",
      faces: "Familiar Faces",
      brain: "Brain",
      voice: "Voice",
    },
    profile: {
      title: "Robot Profile",
      robotName: "Robot Name",
      ownerName: "Owner Name",
      homeCity: "Home City (Weather)",
      homeCityPlaceholder: "e.g. London (optional)",
      homeCityHint: "City name only (never a street address) — used when you ask for the weather.",
      language: "Language",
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
        "Add a Gemini API key in the Brain tab to unlock expressive natural character voices.",
      aiPitch: (pct) => `AI Voice Pitch (${pct}%)`,
      browserPitch: (pct) => `Offline Voice Pitch (${pct}%)`,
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
      testBrowserVoice: "Test Offline Voice",
      singleSystemVoiceHint:
        "Tip: your browser only reports 1 voice for this language right now. On Android/Chrome you can install extra system voices in Text-to-Speech settings.",
    },
    brain: {
      hint: "Stored only in this browser on this phone — never uploaded to GitHub!",
      apiKeyLabel: "Gemini API Key",
      apiKeyPlaceholder: "AIza...",
      aiCheckbox: "Use AI Brain (Gemini)",
      aiHintWithKey:
        "Streams short, child-safe Gemini replies and remembers your recent chat.",
      aiHintNoKey:
        "Add a Gemini API key above to enable AI Brain and AI Voice.",
      retryAi: "Try AI Brain Again",
      testAiKey: "Test Key",
      testingAiKey: "Testing Gemini connection...",
      testAiKeyOk: "Connected! Gemini AI is ready.",
      testAiKeyFail: {
        offline: () => "No internet connection right now.",
        "invalid-key": () => "API key didn't work — double-check it in Google AI Studio.",
        quota: (time) =>
          time
            ? `Quota limit reached — try again in ${time}.`
            : "Quota limit reached — try again in a moment.",
        error: () => "Temporary Gemini error — try again in a moment.",
      },
      offlineHintFallback:
        "Used automatically if the AI Brain goes offline, is switched off, or hits quota.",
      offlineHintActive:
        "Currently the active brain (AI Brain is turned off or has no API key).",
      offlineAbilities:
        "Works 100% offline in EN & PT-BR: time, date, timers, coin flips, dice rolls, friendly greetings, kid-safe jokes, space & dinosaur facts, spoken maths, and all robot commands.",
      testOfflineBrain: "Test Offline Brain",
    },
    faces: {
      title: "Familiar Faces (Private on This Device)",
      hint: "Uses the robot's front camera. Photos stay privately inside this robot only!",
      startCamera: "Start Camera",
      stopCamera: "Stop Camera",
      enrolPlaceholder: (example) => `Name (e.g. ${example})`,
      saveFace: "Save Face",
      noFaces: "No faces saved yet.",
      deleteFace: (name) => `Delete ${name}`,
    },
    hardware: {
      title: "Body, Mic, Camera & Safety",
      hint: "Pair the robot body over Bluetooth, toggle the microphone or camera, and test the table-edge & wall-bump safety reflexes.",
      connectBody: "Connect Body",
      bodyConnected: "Body Connected",
      cameraOn: "Camera On",
      cameraOff: "Camera Off",
      cameraOnTitle: "Camera is on for private face recognition — tap to turn off",
      cameraOffTitle: "Camera is off — tap to turn on",
      testEdge: "Test Edge",
      testEdgeTitle: "Simulate a table-edge cliff sensor trigger",
      testWall: "Test Wall",
      testWallTitle: "Simulate a front ultrasonic wall sensor trigger",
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
      hardware: "Hardware",
      profile: "Perfil",
      faces: "Rostos Conhecidos",
      brain: "Cérebro",
      voice: "Voz",
    },
    profile: {
      title: "Perfil do Robô",
      robotName: "Nome do Robô",
      ownerName: "Nome do Dono",
      homeCity: "Cidade (Previsão do Tempo)",
      homeCityPlaceholder: "ex.: São Paulo (opcional)",
      homeCityHint: "Só o nome da cidade (nunca o endereço) — usado quando você perguntar o tempo.",
      language: "Idioma",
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
        "Adicione uma chave do Gemini na aba Cérebro para destravar vozes naturais expressivas.",
      aiPitch: (pct) => `Tom da Voz IA (${pct}%)`,
      browserPitch: (pct) => `Tom da Voz Offline (${pct}%)`,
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
      testBrowserVoice: "Testar Voz Offline",
      singleSystemVoiceHint:
        "Dica: o navegador só mostrou 1 voz neste idioma. No Android/Chrome você pode baixar mais vozes nas configurações de texto para fala.",
    },
    brain: {
      hint: "Fica salvo só neste navegador neste celular — nunca vai para o GitHub!",
      apiKeyLabel: "Chave da API Gemini",
      apiKeyPlaceholder: "AIza...",
      aiCheckbox: "Usar Cérebro de IA (Gemini)",
      aiHintWithKey:
        "Responde em tempo real com segurança infantil e lembra do papo recente.",
      aiHintNoKey:
        "Adicione uma chave da API Gemini acima para ativar o Cérebro de IA e a Voz de IA.",
      retryAi: "Tentar Cérebro de IA",
      testAiKey: "Testar Chave",
      testingAiKey: "Testando conexão com o Gemini...",
      testAiKeyOk: "Conectado! A IA Gemini está pronta.",
      testAiKeyFail: {
        offline: () => "Sem conexão com a internet agora.",
        "invalid-key": () => "Chave da API não funcionou — confira no Google AI Studio.",
        quota: (time) =>
          time
            ? `Limite de cota atingido — tente de novo em ${time}.`
            : "Limite de cota atingido — tente de novo já já.",
        error: () => "Erro temporário no Gemini — tente de novo já já.",
      },
      offlineHintFallback:
        "Usado automaticamente se o Cérebro de IA ficar sem internet, desligado ou atingir o limite.",
      offlineHintActive:
        "Cérebro principal no momento (o Cérebro de IA está desativado ou sem chave).",
      offlineAbilities:
        "Funciona 100% offline em EN e PT-BR: horas, data, timers, cara ou coroa, dado, cumprimentos, piadas infantis, curiosidades de espaço e dinossauros, contas faladas e todos os comandos.",
      testOfflineBrain: "Testar Cérebro Offline",
    },
    faces: {
      title: "Rostos Conhecidos (Privado neste Aparelho)",
      hint: "Usa a câmera frontal do robô. As fotos ficam guardadas só dentro deste robô!",
      startCamera: "Ligar Câmera",
      stopCamera: "Parar Câmera",
      enrolPlaceholder: (example) => `Nome (ex.: ${example})`,
      saveFace: "Salvar Rosto",
      noFaces: "Nenhum rosto salvo ainda.",
      deleteFace: (name) => `Remover ${name}`,
    },
    hardware: {
      title: "Corpo, Microfone, Câmera e Segurança",
      hint: "Conecte o corpo do robô por Bluetooth, ligue ou desligue o microfone e a câmera e teste os sensores de beira da mesa e de parede.",
      connectBody: "Conectar Corpo",
      bodyConnected: "Corpo Conectado",
      cameraOn: "Câmera Ligada",
      cameraOff: "Câmera Desligada",
      cameraOnTitle: "Câmera ligada para reconhecer rostos — toque para desligar",
      cameraOffTitle: "Câmera desligada — toque para ligar",
      testEdge: "Testar Borda",
      testEdgeTitle: "Simular o sensor de queda na beira da mesa",
      testWall: "Testar Parede",
      testWallTitle: "Simular o sensor ultrassônico de parede na frente",
    },
    screen: {
      title: "Tela e Bateria",
      alwaysOnLabel: "Manter Tela Ligada",
      alwaysOnHint:
        "Desliga a tela sempre ligada automaticamente após esse tempo sem uso para economizar bateria.",
    },
  },
};
