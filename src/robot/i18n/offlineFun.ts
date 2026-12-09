// Kid-safe offline jokes and fun science facts in English and Brazilian Portuguese.

import type { Language } from "../../types.ts";

export const OFFLINE_JOKES: Record<Language, readonly string[]> = {
  en: [
    "Why did the robot go on summer vacation? To recharge its batteries!",
    "What is a robot's favourite snack? Computer chips!",
    "Why did the dinosaur cross the road? Because chickens hadn't been invented yet!",
    "What do you call a sleeping dinosaur? A dino-snore!",
    "Why did the robot pet cross the living room? To get gentle strokes from its best friend!",
    "What kind of music do robot tanks love? Heavy metal!",
    "Why was the computer so good at chatting? It had lots of good bytes!",
  ],
  pt: [
    "O que o robô foi fazer na praia? Recarregar as baterias no sol!",
    "Qual é o lanche favorito de um robô? Batata-chip!",
    "Por que o dinossauro não bate palmas? Porque ele já foi extinto... brincadeira, T-Rex tem bracinho curto!",
    "O que o zero disse para o oito? Belo cinto!",
    "Por que o robô levou um guarda-chuva? Para não enferrujar na chuva de ideias!",
    "Qual é a música favorita de um robô tanque? Heavy metal!",
    "O que o computador foi fazer no médico? Tomar um antivírus!",
  ],
};

export const OFFLINE_FACTS: Record<Language, readonly string[]> = {
  en: [
    "Octopuses have three hearts and blue blood! Pretty wild, right?",
    "A day on Venus is longer than a whole year on Venus!",
    "LEGO bricks made in 1958 still snap together with brand-new bricks today!",
    "Honeybees can recognise human faces, just like I am learning to do!",
  ],
  pt: [
    "Polvos têm três corações e sangue azul! Demais, né?",
    "Um dia em Vênus dura mais tempo que um ano inteiro em Vênus!",
    "Peças de LEGO feitas em 1958 ainda encaixam direitinho nas peças novas de hoje!",
    "Abelhas conseguem reconhecer rostos humanos, igualzinho eu tô aprendendo!",
  ],
};
