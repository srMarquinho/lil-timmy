// Bilingual (EN + PT-BR) label lookup for the see-through Gaming Remote overlay.

import type { Language } from "../types.ts";

export interface RemoteLabels {
  title: string;
  openButton: string;
  close: string;
  closePicker: string;
  standbyButtonLabel: string;
  standbyButtonTitle: string;
  typeButtonLabel: string;
  typeButtonTitle: string;
  typeModalTitle: string;
  typeInputPlaceholder: string;
  typeInputAria: string;
  typeSendLabel: string;
  typeCloseLabel: string;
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
  reset: string;
  resetTitle: string;
  joystickAria: string;
}

export const REMOTE_LABELS: Record<Language, RemoteLabels> = {
  en: {
    title: "Remote Control",
    openButton: "Remote Control",
    close: "Close Remote Control",
    closePicker: "Close Picker",
    standbyButtonLabel: "Standby",
    standbyButtonTitle: "Test standby mode (quietly munching doughnuts)",
    typeButtonLabel: "Chat",
    typeButtonTitle: "Type a message instead of using voice",
    typeModalTitle: "Chat",
    typeInputPlaceholder: "Type a message or command…",
    typeInputAria: "Message to send to the robot",
    typeSendLabel: "Send",
    typeCloseLabel: "Close typing box",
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
    reset: "Reset",
    resetTitle: "Reset to default",
    joystickAria: "Drive joystick — drag to move, release to stop",
  },
  pt: {
    title: "Controle Remoto",
    openButton: "Controle Remoto",
    close: "Fechar Controle Remoto",
    closePicker: "Fechar Seletor",
    standbyButtonLabel: "Espera",
    standbyButtonTitle: "Testar modo de espera (comendo rosquinhas em silêncio)",
    typeButtonLabel: "Chat",
    typeButtonTitle: "Digitar uma mensagem em vez de usar a voz",
    typeModalTitle: "Chat",
    typeInputPlaceholder: "Digite uma mensagem ou comando…",
    typeInputAria: "Mensagem para enviar ao robô",
    typeSendLabel: "Enviar",
    typeCloseLabel: "Fechar caixa de texto",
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
    reset: "Resetar",
    resetTitle: "Voltar ao padrão",
    joystickAria: "Joystick de direção — arraste para mover, solte para parar",
  },
};
