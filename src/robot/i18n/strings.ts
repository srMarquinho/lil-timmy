// Core bilingual UI strings and helper for picking a random line (EN + PT-BR).

import type { Expression } from "../../types.ts";
import { EXPRESSION_META } from "./faces.ts";

export const STRINGS = {
  en: {
    micOn: "Mic On",
    micOff: "Mic Off",
    micOnTitle: (name: string) =>
      `Microphone is ON — say "Hey ${name}" to talk, or tap to mute`,
    micOffTitle: "Microphone is OFF — tap to start listening",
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
    micOn: "Ouvindo",
    micOff: "Mic Off",
    micOnTitle: (name: string) =>
      `Microfone LIGADO — diga "Hey ${name}" para falar, ou toque para silenciar`,
    micOffTitle: "Microfone DESLIGADO — toque para começar a ouvir",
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
