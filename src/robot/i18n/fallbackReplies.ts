// Catch-all offline & AI fallback replies in English and Brazilian Portuguese.

import type { BrainFallbackReason, Language } from "../../types.ts";

export type OfflineCatchAllKey = "no-key" | BrainFallbackReason;

export const OFFLINE_FALLBACK_REPLIES: Record<
  Language,
  Record<OfflineCatchAllKey, (person: string, cooldownLabel: string) => string>
> = {
  en: {
    "no-key": (person) =>
      `Ooh, good question, ${person}! Right now I'm running on my offline brain. Add a free Gemini key in Settings to unlock my full power — or ask me for a joke!`,
    offline: (person) =>
      `Oops, no internet right now, ${person}, so I'm using my offline brain! Ask me a joke or maths while we wait for Wi-Fi!`,
    "invalid-key": (person) =>
      `Hmm, my Gemini key didn't work, ${person} — let's check it in Settings! Meanwhile my offline brain can tell you a joke!`,
    quota: (person, time) =>
      `Whoa, ${person}, my AI brain needs a quick breather — it'll be back in about ${time}! Ask me a joke or a fun fact while it recharges!`,
    error: (person) =>
      `My AI brain had a tiny hiccup, ${person}, so my backup brain jumped in! Try again in a moment — or ask me for a joke!`,
  },
  pt: {
    "no-key": (person) =>
      `Boa pergunta, ${person}! Agora tô usando meu cérebro offline. Coloca uma chave do Gemini nas Configurações pra liberar meu poder total — ou me pede uma piada!`,
    offline: (person) =>
      `Ops, ${person}, tô sem internet agora, então tô usando meu cérebro offline! Me pede uma piada ou conta de matemática enquanto o Wi-Fi não volta!`,
    "invalid-key": (person) =>
      `Hmm, ${person}, minha chave do Gemini não funcionou — vamos conferir nas Configurações! Enquanto isso meu cérebro offline pode contar uma piada!`,
    quota: (person, time) =>
      `Uau, ${person}, meu cérebro de IA precisa de uma pausa rapidinha — ele volta em uns ${time}! Me pede uma piada ou curiosidade enquanto ele recarrega!`,
    error: (person) =>
      `Meu cérebro de IA deu uma engasgada, ${person}, então o reserva entrou em ação! Tenta de novo já já — ou me pede uma piada!`,
  },
};
