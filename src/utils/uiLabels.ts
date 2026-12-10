// Bilingual UI label and prompt lookup objects for presenters and store slices.

import type { BleErrorKind } from "../robot/ble.ts";
import type { MicErrorKind } from "../robot/ears.ts";
import type { Language, ScreenAlwaysOnOption } from "../types.ts";

export const SCREEN_ALWAYS_ON_LABELS: Record<Language, Record<ScreenAlwaysOnOption, string>> = {
  en: {
    0: "Off (phone default)",
    5: "5 minutes",
    15: "15 minutes",
    30: "30 minutes",
    60: "1 hour",
    120: "2 hours",
    always: "Always on (no limit)",
  },
  pt: {
    0: "Desligado (padrão do celular)",
    5: "5 minutos",
    15: "15 minutos",
    30: "30 minutos",
    60: "1 hora",
    120: "2 horas",
    always: "Sempre ligada (sem limite)",
  },
};

export const SCREEN_ALWAYS_ON_BY_VALUE: Record<string, ScreenAlwaysOnOption> = {
  "0": 0,
  "5": 5,
  "15": 15,
  "30": 30,
  "60": 60,
  "120": 120,
  always: "always",
};

export type QuickChipKind = "dance" | "joke";

export const QUICK_CHIP_PROMPTS: Record<Language, Record<QuickChipKind, string>> = {
  en: {
    dance: "dance",
    joke: "tell me a joke",
  },
  pt: {
    dance: "dança",
    joke: "conta uma piada",
  },
};

export const BLE_ERROR_STRING_KEY: Record<
  BleErrorKind,
  "bleCancelled" | "bleUnsupported" | "bleFailed"
> = {
  cancelled: "bleCancelled",
  unsupported: "bleUnsupported",
  failed: "bleFailed",
};

export const MIC_ERROR_STRING_KEY: Record<
  MicErrorKind,
  "micNotAllowed" | "micNoDevice" | "micNetwork" | "micFailed"
> = {
  "not-allowed": "micNotAllowed",
  "no-mic": "micNoDevice",
  network: "micNetwork",
  unknown: "micFailed",
};
