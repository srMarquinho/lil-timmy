// Bilingual petting, table-edge cliff, wall-bump, and wake-word reactions (EN + PT-BR).

import type { Expression, Language, TouchSpot } from "../../types.ts";

interface TouchReaction {
  mood: Expression;
  lines: readonly string[];
}

export const TOUCH_REACTIONS: Record<Language, Record<TouchSpot, TouchReaction>> = {
  en: {
    head: { mood: "happy", lines: ["Hehe, hey, that tickles!", "Ooh, nice head pats!", "Whoa, I love head rubs!"] },
    left_cheek: { mood: "happy", lines: ["Aww, awesome cheek scratches!", "My left cheek feels super cozy!"] },
    right_cheek: { mood: "excited", lines: ["Wheee! Right cheek boop!", "Haha, that's my favourite tickle spot!"] },
    back: { mood: "sleepy", lines: ["Mmmm... gentle back rubs make me sleepy.", "Purr... wait, do LEGO robots purr?"] },
    side: { mood: "happy", lines: ["Hey! That tickles my LEGO armour!"] },
    love_overload: { mood: "love", lines: ["WHOA! Best pets ever! My heart is totally glowing!"] },
    stroke: {
      mood: "love",
      lines: [
        "Mmm, gentle strokes! I'm the happiest buddy ever, {owner}!",
        "Hehe, awesome! That swipe feels so good, {owner}!",
        "Aww, keep petting me like that, {owner}! Power level at 100%!",
      ],
    },
    double_tap: {
      mood: "annoyed",
      lines: [
        "Hey! Quit poking me twice! A gentle swipe is way nicer!",
        "Hmph! Double-taps mess up my focus! Stroke me gently instead!",
        "Whoa, easy there! No double-tapping my face, please!",
      ],
    },
  },
  pt: {
    head: { mood: "happy", lines: ["Hehe, ei, isso faz cócegas!", "Ai que carinho bom na cabeça!", "Uau, adoro cafuné!"] },
    left_cheek: { mood: "happy", lines: ["Awn, que carinho bom na bochecha!", "Que gostoso, tô todo feliz!"] },
    right_cheek: { mood: "excited", lines: ["Uhuu! Bochecha direita ativada!", "Haha, esse é o meu ponto favorito de cócegas!"] },
    back: { mood: "sleepy", lines: ["Mmmm... carinho nas costas dá até soninho.", "Ronrom... espera, robô de LEGO ronrona?"] },
    side: { mood: "happy", lines: ["Ei! Isso faz cócegas na minha armadura de LEGO!"] },
    love_overload: { mood: "love", lines: ["UAU! Melhor carinho do mundo! Meu coração tá brilhando demais!"] },
    stroke: {
      mood: "love",
      lines: [
        "Mmm, que carinho gostoso! Sou o parceiro mais feliz do mundo, {owner}!",
        "Hehe, demais! Adorei esse carinho, {owner}!",
        "Awn, continua fazendo carinho assim, {owner}! Energia lá em cima!",
      ],
    },
    double_tap: {
      mood: "annoyed",
      lines: [
        "Ei! Para de dar dois toques no meu rosto! Faz um carinho devagar que é bem melhor!",
        "Hmph! Dois toques seguidos me tiram do sério! Desliza o dedo com carinho!",
        "Opa, calma aí! Sem batidinha dupla na minha cara, por favor!",
      ],
    },
  },
};

export const CLIFF_REACTIONS: Record<Language, readonly string[]> = {
  en: [
    "Whoa! That's the edge of the table! Good thing my edge sensors stopped me!",
    "Yikes! Table cliff ahead! Stepping back safely!",
    "Whoa, close one! Almost went skydiving off the table! Good thing my brakes worked!",
  ],
  pt: [
    "Eita! É a beira da mesa! Ainda bem que meus sensores frearam a tempo!",
    "Ufa! Abismo da mesa bem na frente! Dando ré com segurança!",
    "Opa, essa foi por pouco! Quase pulei da mesa! Ainda bem que os freios funcionaram!",
  ],
};

export const BUMP_REACTIONS: Record<Language, readonly string[]> = {
  en: [
    "Whoa! Wall right ahead! Good thing my sonar stopped me before a bonk!",
    "Beep-boop! Obstacle spotted! Backing up and turning around safely!",
    "Close call! Almost gave that wall a LEGO high-five! Brakes to the rescue!",
  ],
  pt: [
    "Opa! Parede bem na frente! Ainda bem que meu sonar freou antes da batida!",
    "Bip-bop! Obstáculo na área! Dando ré e virando com segurança!",
    "Essa foi por pouco! Quase dei uma cabeçada na parede! Ainda bem que os freios funcionaram!",
  ],
};

export const WAKE_ACKS: Record<Language, readonly string[]> = {
  en: ["Yeah? I'm listening!", "Hey! What's up?", "I'm here! What do you need?"],
  pt: ["Oi? Tô ouvindo!", "E aí! Pode falar!", "Tô aqui! O que manda?"],
};
