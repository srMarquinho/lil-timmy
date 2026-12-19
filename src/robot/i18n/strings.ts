// Core bilingual UI strings and helper for picking a random line (EN + PT-BR).

import type { Expression } from "../../types.ts";
import { EXPRESSION_META } from "./faces.ts";

export const STRINGS = {
  en: {
    placeholder: "Ask me anything or give an order...",
    send: "Send",
    micOn: "Mic On",
    micOff: "Mic Off",
    micOnTitle: (name: string) =>
      `Microphone is ON — say "Hey ${name}" to talk, or tap to mute`,
    micOffTitle: "Microphone is OFF — tap to start listening",
    micUnsupported: "Speech recognition isn't supported here — use Chrome or type below!",
    micNotAllowed:
      "Mic permission is blocked! Allow Microphone in Chrome site settings (and make sure the URL uses https://).",
    micNoDevice:
      "I couldn't find a working microphone on this device — check that no other app is using it!",
    micNetwork:
      "Voice recognition needs internet (or an offline language pack) — check Wi-Fi or type below!",
    micFailed: "Oops, my ears hit a snag! Tap Mic again or type below.",
    connectBody: "Body",
    connectedBody: "BLE On",
    bleCancelled: "No problem! Staying in simulation mode for now.",
    bleUnsupported: "Web Bluetooth isn't available here — use Chrome on Android or macOS!",
    bleFailed: "Couldn't connect to the robot body — check that it's powered on and Bluetooth is on!",
    edgeBtn: "Edge",
    greetingBoot: (name: string, owner: string) =>
      `Hey! I'm ${name}, ${owner}'s robot buddy! Swipe gently to pet me, or let's chat and tell jokes!`,
    langSwitched: "Awesome! Now speaking English — let's go!",
    faceChanged: (exp: Expression) => `Look! My ${EXPRESSION_META[exp].en} face!`,
    faceStyleChanged: (label: string) => `Whoa! Switched to my ${label} face!`,
    voiceChanged: (preset: string) => `Ta-da! Now using my ${preset} voice!`,
    speakerVoiceChanged: (name: string) => `Awesome! Switched speaker voice to ${name}!`,
    voicesList: (list: string) => `My voices are: ${list}.`,
    moveDone: (action: string) => `Done! (${action})`,
    stopped: "Frozen like a statue!",
    whoKnown: (person: string) => `Hey ${person}! Awesome to see you!`,
    whoUnknown: "Hmm, I don't know you yet! Open Settings to save your face.",
    greetFace: (person: string) => `Hey ${person}! Great to see you!`,
    help: "Try: what time is it, what's the weather, set a timer for 5 minutes, flip a coin, roll a dice, go forward, dance, make a pirate face, fala português, or ask me any everyday question!",
    edgeClear: "All clear — no table edge spotted!",
    wallClear: "All clear — no wall ahead!",
  },
  pt: {
    placeholder: "Pergunte qualquer coisa ou dê uma ordem...",
    send: "Enviar",
    micOn: "Ouvindo",
    micOff: "Mic Off",
    micOnTitle: (name: string) =>
      `Microfone LIGADO — diga "Hey ${name}" para falar, ou toque para silenciar`,
    micOffTitle: "Microfone DESLIGADO — toque para começar a ouvir",
    micUnsupported: "Microfone não suportado neste navegador — use Chrome ou digite abaixo!",
    micNotAllowed:
      "O microfone está bloqueado! Libere o Microfone nas permissões do Chrome (e veja se o endereço usa https://).",
    micNoDevice:
      "Não encontrei um microfone funcionando neste aparelho — veja se outro app não está usando ele!",
    micNetwork:
      "O reconhecimento de voz precisa de internet (ou pacote offline) — veja o Wi-Fi ou digite abaixo!",
    micFailed: "Ops, meus ouvidos travaram! Toque em Mic de novo ou digite abaixo.",
    connectBody: "Corpo",
    connectedBody: "BLE Ok",
    bleCancelled: "Sem problemas! Continuo no modo simulação por enquanto.",
    bleUnsupported: "Bluetooth Web não está disponível aqui — use o Chrome no Android ou macOS!",
    bleFailed: "Não consegui conectar ao corpo do robô — veja se ele está ligado e com o Bluetooth ativado!",
    edgeBtn: "Beira",
    greetingBoot: (name: string, owner: string) =>
      `E aí! Eu sou o ${name}, o parceiro robô do ${owner}! Deslize o dedo para fazer carinho, ou vamos conversar e contar piadas!`,
    langSwitched: "Demais! Agora tô falando português do Brasil — bora lá!",
    faceChanged: (exp: Expression) => `Olha só! Cara de ${EXPRESSION_META[exp].pt}!`,
    faceStyleChanged: (label: string) => `Uau! Mudei pro rosto ${label}!`,
    voiceChanged: (preset: string) => `Tchanã! Agora tô com a voz de ${preset}!`,
    speakerVoiceChanged: (name: string) => `Demais! Troquei a voz do sistema para ${name}!`,
    voicesList: (list: string) => `Minhas vozes são: ${list}.`,
    moveDone: (action: string) => `Prontinho! (${action})`,
    stopped: "Parado igual estátua!",
    whoKnown: (person: string) => `E aí, ${person}! Que demais te ver!`,
    whoUnknown: "Hmm, ainda não te conheço! Abre as Configurações pra salvar seu rosto.",
    greetFace: (person: string) => `E aí, ${person}! Que legal te ver!`,
    help: "Tenta dizer: que horas são, como está o tempo, coloca um timer de 5 minutos, cara ou coroa, joga um dado, vai pra frente, dança, cara de pirata, speak English, ou me faz qualquer pergunta do dia a dia!",
    edgeClear: "Tudo limpo — nenhuma beira de mesa por aqui!",
    wallClear: "Caminho livre — nenhuma parede na frente!",
  },
} as const;

export function pickRandom<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}
