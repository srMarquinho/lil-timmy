// Bilingual (EN + PT-BR) label lookup for the see-through Gaming Remote overlay.

import type { Language } from "../types.ts";
import type { DriveDirection } from "./joystick.ts";

export interface RemoteLabels {
  title: string;
  openButton: string;
  close: string;
  closePicker: string;
  standbyButtonLabel: string;
  standbyButtonTitle: string;
  dance: string;
  joke: string;
  faces: string;
  voices: string;
  facesAria: string;
  voicesAria: string;
  faceStyleLabel: string;
  expressionsLabel: string;
  eyeColourLabel: string;
  random: string;
  randomTitle: string;
  joystickAria: string;
  directions: Record<DriveDirection, string>;
}

export const REMOTE_LABELS: Record<Language, RemoteLabels> = {
  en: {
    title: "Remote Control",
    openButton: "Remote Control",
    close: "Close Remote Control",
    closePicker: "Close Picker",
    standbyButtonLabel: "Standby",
    standbyButtonTitle: "Test standby mode (quietly munching doughnuts)",
    dance: "Dance",
    joke: "Joke",
    faces: "Faces",
    voices: "Voices",
    facesAria: "Face expressions",
    voicesAria: "Robot voices",
    faceStyleLabel: "Face Style",
    expressionsLabel: "Expressions",
    eyeColourLabel: "Eye Colour",
    random: "Random",
    randomTitle: "Pick a random one",
    joystickAria: "Drive joystick — drag to move, release to stop",
    directions: {
      FWD: "Forward",
      BACK: "Back",
      LEFT: "Left",
      RIGHT: "Right",
    },
  },
  pt: {
    title: "Controle Remoto",
    openButton: "Controle Remoto",
    close: "Fechar Controle Remoto",
    closePicker: "Fechar Seletor",
    standbyButtonLabel: "Espera",
    standbyButtonTitle: "Testar modo de espera (comendo rosquinhas em silêncio)",
    dance: "Dançar",
    joke: "Piada",
    faces: "Caras",
    voices: "Vozes",
    facesAria: "Expressões do rosto",
    voicesAria: "Vozes do robô",
    faceStyleLabel: "Estilo do Rosto",
    expressionsLabel: "Expressões",
    eyeColourLabel: "Cor dos Olhos",
    random: "Aleatório",
    randomTitle: "Escolher um aleatório",
    joystickAria: "Joystick de direção — arraste para mover, solte para parar",
    directions: {
      FWD: "Frente",
      BACK: "Ré",
      LEFT: "Esquerda",
      RIGHT: "Direita",
    },
  },
};
