// Bilingual voice preset metadata & sample preview lines (EN + PT-BR).

import type { Expression } from "../../types.ts";
import { STRINGS } from "./strings.ts";

export const VOICE_PRESET_NAMES: readonly string[] = [
  "normal",
  "gumball",
  "richard",
  "robot",
  "chipmunk",
  "giant",
  "whisper",
  "ninja",
  "alien",
  "pirate",
  "baby",
  "dino",
  "turbo",
  "sloth",
  "ghost",
  "hero",
  "helium",
  "sleepy",
  "kitty",
  "wizard",
  "gamer",
  "king",
];

export interface VoicePresetMeta {
  emoji: string;
  en: string;
  pt: string;
  mood: Expression;
  sampleEn: string;
  samplePt: string;
}

export const VOICE_PRESET_META: Record<string, VoicePresetMeta> = {
  normal: {
    emoji: "🙂",
    en: "normal",
    pt: "normal",
    mood: "happy",
    sampleEn: "Hey buddy! I'm back to my regular awesome voice — let's do this!",
    samplePt: "E aí, parceiro! Voltei pra minha voz normal — bora nessa!",
  },
  gumball: {
    emoji: "😸",
    en: "Gumball",
    pt: "Gumball",
    mood: "cat",
    sampleEn:
      "WAIT A SECOND! Did someone say adventure?! This is either the greatest idea ever or totally gonna explode!",
    samplePt:
      "PERAÍ! Alguém falou em aventura?! Isso vai ser a melhor ideia do mundo ou vai dar super errado!",
  },
  richard: {
    emoji: "🐰",
    en: "Richard",
    pt: "Richard",
    mood: "happy",
    sampleEn:
      "Uhhhh... hehe! Hey buddy! Is it snack time yet? I was just resting my eyes on the couch... ooh, donuts!",
    samplePt:
      "Uhhhh... hehe! E aí, filhão! Já tá na hora do lanche? Eu só tava descansando os olhos no sofá... oba, rosquinhas!",
  },
  robot: {
    emoji: "🤖",
    en: "robot",
    pt: "robô",
    mood: "cool",
    sampleEn: "BEEP-BOOP! Scanning for fun... 100% awesome detected!",
    samplePt: "BIP-BUP! Escaneando diversão... 100% incrível detectado!",
  },
  chipmunk: {
    emoji: "🐿️",
    en: "chipmunk",
    pt: "esquilo",
    mood: "excited",
    sampleEn: "Chitter-chatter! Hey hey hey, who hid all the acorns?!",
    samplePt: "Tchiri-tchiri! Ei ei ei, quem escondeu todas as nozes?!",
  },
  giant: {
    emoji: "👹",
    en: "giant",
    pt: "gigante",
    mood: "angry",
    sampleEn: "FEE-FI-FO-FUM! Big friendly giant stomping onto the table!",
    samplePt: "FE-FI-FO-FUM! Gigante grandão e bonzinho pisando na mesa!",
  },
  whisper: {
    emoji: "🤫",
    en: "whisper",
    pt: "sussurro",
    mood: "shy",
    sampleEn: "Psst... hey... secret mission mode! Nobody can hear us...",
    samplePt: "Psiu... ei... modo missão secreta! Ninguém tá ouvindo...",
  },
  ninja: {
    emoji: "🥷",
    en: "ninja",
    pt: "ninja",
    mood: "ninja",
    sampleEn: "Shadow Clone Ninja Mode activated! I'm all fired up — let's go!",
    samplePt: "Modo Ninja das Sombras ativado! Tô com tudo — bora lá!",
  },
  alien: {
    emoji: "👽",
    en: "alien",
    pt: "alien",
    mood: "alien",
    sampleEn: "Greetings, Earthling! Take me to your snacks and LEGO bricks!",
    samplePt: "Saudações, terráqueo! Leve-me aos seus lanches e peças de LEGO!",
  },
  pirate: {
    emoji: "🏴‍☠️",
    en: "pirate",
    pt: "pirata",
    mood: "pirate",
    sampleEn: "Ahoy, matey! All aboard the LEGO pirate ship, arrgh!",
    samplePt: "Ahoy, marujo! Todos a bordo do navio pirata de LEGO, arrgh!",
  },
  baby: {
    emoji: "👶",
    en: "baby",
    pt: "bebê",
    mood: "puppy",
    sampleEn: "Goo-goo ga-ga! Hehe, I'm just a tiny little baby robot!",
    samplePt: "Gugu dadá! Hehe, eu sou só um bebezinho robô!",
  },
  dino: {
    emoji: "🦖",
    en: "T-Rex",
    pt: "dinossauro",
    mood: "fire",
    sampleEn: "ROAAAR! Watch out, tiny humans — T-Rex Timmy is stomping through!",
    samplePt: "ROAAAR! Cuidado, humanos — o Dinossauro Timmy chegou pisando forte!",
  },
  turbo: {
    emoji: "⚡",
    en: "turbo",
    pt: "turbo",
    mood: "lightning",
    sampleEn: "ZOOM-ZOOM-ZOOM! Hyper turbo speed engaged, faster than a rocket!",
    samplePt: "ZUM-ZUM-ZUM! Velocidade hiper turbo ativada, mais rápido que um foguete!",
  },
  sloth: {
    emoji: "🦥",
    en: "sloth",
    pt: "preguiça",
    mood: "sleepy",
    sampleEn: "Heeeeey... duuuude... nooo... ruuuush... take it eeeeasy...",
    samplePt: "Oooooi... caaara... seeeem... preeeessa... vai na boooa...",
  },
  ghost: {
    emoji: "👻",
    en: "ghost",
    pt: "fantasma",
    mood: "ghost",
    sampleEn: "Booooo! Hehe, did I spook ya? Just your friendly floating ghost!",
    samplePt: "Buuuuu! Hehe, te assustei? Sou só seu fantasma amigão!",
  },
  hero: {
    emoji: "🦸",
    en: "superhero",
    pt: "super-herói",
    mood: "superhero",
    sampleEn: "Never fear! Captain Timmy is here to save the day!",
    samplePt: "Não tema! Capitão Timmy chegou para salvar o dia!",
  },
  helium: {
    emoji: "🎈",
    en: "helium",
    pt: "hélio",
    mood: "silly",
    sampleEn: "Hehehe! Whoa, my voice floated up to the ceiling like a balloon!",
    samplePt: "Hehehe! Uau, minha voz subiu lá pro teto igual balão de festa!",
  },
  sleepy: {
    emoji: "😴",
    en: "sleepy",
    pt: "com sono",
    mood: "sleepy",
    sampleEn: "Yaaawn... five more minutes... my batteries need a cozy nap...",
    samplePt: "Bocejo... só mais cinco minutinhos... minha bateria precisa de uma soneca...",
  },
  kitty: {
    emoji: "🐱",
    en: "kitty",
    pt: "gatinho",
    mood: "cat",
    sampleEn: "Meow! Purr-purr... any yummy snacks or chin scratches for a kitty?",
    samplePt: "Miau! Ronrom... tem petisco gostoso ou carinho no queixo pra esse gatinho?",
  },
  wizard: {
    emoji: "🧙",
    en: "wizard",
    pt: "mago",
    mood: "starry",
    sampleEn: "Abracadabra! By my glowing circuits, I summon awesome adventures!",
    samplePt: "Abracadabra! Pelos meus circuitos mágicos, eu conjuro grandes aventuras!",
  },
  gamer: {
    emoji: "🎮",
    en: "gamer",
    pt: "gamer",
    mood: "gamer",
    sampleEn: "Let's gooo! GG, pro-gamer mode unlocked, ready to play!",
    samplePt: "Boraaa! GG demais, modo pro-gamer desbloqueado, bora jogar!",
  },
  king: {
    emoji: "👑",
    en: "royal",
    pt: "rei",
    mood: "king",
    sampleEn: "Hear ye, hear ye! Bow before the mighty King of the Desk!",
    samplePt: "Ouçam todos! Reverenciem o grande Rei da Mesa!",
  },
};

export function getVoicePresetMeta(preset: string): VoicePresetMeta {
  return (
    VOICE_PRESET_META[preset] ?? {
      emoji: "🗣️",
      en: preset,
      pt: preset,
      mood: "excited",
      sampleEn: STRINGS.en.voiceChanged(preset),
      samplePt: STRINGS.pt.voiceChanged(preset),
    }
  );
}
