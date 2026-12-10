// Bilingual (EN + PT-BR) label and visual-state lookup constants for the AI Brain
// and Offline Fallback Brain.

import type {
  BrainFallbackReason,
  BrainState,
  BrainStatusTone,
  BrainVisualKey,
  Language,
} from "../types.ts";

export const IDLE_BRAIN_STATE: BrainState = {
  fallbackReason: null,
  lastReplySource: null,
};

export const BRAIN_SECTION_TITLES: Record<
  Language,
  {
    ai: string;
    offline: string;
  }
> = {
  en: {
    ai: "AI Brain (Gemini)",
    offline: "Built-in Offline Brain",
  },
  pt: {
    ai: "Cérebro de IA (Gemini)",
    offline: "Cérebro Offline",
  },
};

export interface OfflineBrainBadgeDisplay {
  tone: "cache" | "browser";
  isActive: boolean;
  label: string;
  title: string;
}

export const OFFLINE_BRAIN_BADGES: Record<
  Language,
  Record<"active" | "standby", OfflineBrainBadgeDisplay>
> = {
  en: {
    active: {
      tone: "cache",
      isActive: true,
      label: "Active",
      title: "The Built-in Offline Brain is currently answering.",
    },
    standby: {
      tone: "browser",
      isActive: false,
      label: "Standby",
      title: "Ready to step in if the AI Brain goes offline or hits quota.",
    },
  },
  pt: {
    active: {
      tone: "cache",
      isActive: true,
      label: "Ativo",
      title: "O Cérebro Offline está respondendo no momento.",
    },
    standby: {
      tone: "browser",
      isActive: false,
      label: "Em Espera",
      title: "Pronto para assumir se o Cérebro de IA ficar sem internet ou atingir o limite.",
    },
  },
};

export const BRAIN_VISUAL_KEY_BY_REASON: Record<BrainFallbackReason, BrainVisualKey> = {
  offline: "fallback-offline",
  "invalid-key": "fallback-invalid-key",
  quota: "fallback-quota",
  error: "fallback-error",
};

export const BRAIN_TONE_BY_VISUAL_KEY: Record<BrainVisualKey, BrainStatusTone> = {
  ai: "ai",
  offline: "offline",
  "fallback-offline": "fallback",
  "fallback-invalid-key": "error",
  "fallback-quota": "quota",
  "fallback-error": "fallback",
};

export const BRAIN_STATUS_LABELS: Record<
  Language,
  Record<BrainVisualKey, (cooldown: string) => string>
> = {
  en: {
    ai: () => "AI Brain Active",
    offline: () => "Offline Mode",
    "fallback-offline": () => "Fallback (Offline)",
    "fallback-invalid-key": () => "Fallback (Check API Key)",
    "fallback-quota": (time) =>
      time ? `Fallback (Quota ${time})` : "Fallback (Quota Cooling Down)",
    "fallback-error": () => "Fallback (Temporary Error)",
  },
  pt: {
    ai: () => "Cérebro IA Ativo",
    offline: () => "Modo Offline",
    "fallback-offline": () => "Reserva (Sem Internet)",
    "fallback-invalid-key": () => "Reserva (Ver Chave API)",
    "fallback-quota": (time) => (time ? `Reserva (Limite ${time})` : "Reserva (Limite Atingido)"),
    "fallback-error": () => "Reserva (Erro Temporário)",
  },
};

export const BRAIN_DETAIL_MESSAGES: Record<
  Language,
  Record<BrainVisualKey, (cooldown: string) => string>
> = {
  en: {
    ai: () => "Gemini AI Brain is active and ready.",
    offline: () => "AI Brain is off or has no API key — using the built-in Offline Brain.",
    "fallback-offline": () =>
      "No internet connection — using the Offline Brain automatically until Wi-Fi returns.",
    "fallback-invalid-key": () =>
      "Gemini rejected this API key (401/403) — double-check it in Google AI Studio.",
    "fallback-quota": (time) =>
      `Gemini rate limit reached${time ? ` (${time} left)` : ""} — Lil Timmy is resting on the Offline Brain until it recharges.`,
    "fallback-error": () =>
      "Gemini had a temporary hiccup — using the Offline Brain for now. Try again in a moment.",
  },
  pt: {
    ai: () => "O Cérebro de IA Gemini está ativo e pronto.",
    offline: () =>
      "O Cérebro de IA está desligado ou sem chave — usando o Cérebro Offline integrado.",
    "fallback-offline": () =>
      "Sem conexão com a internet — usando o Cérebro Offline automaticamente até o Wi-Fi voltar.",
    "fallback-invalid-key": () =>
      "O Gemini recusou esta chave de API (401/403) — confira no Google AI Studio.",
    "fallback-quota": (time) =>
      `Limite do Gemini atingido${time ? ` (${time} restantes)` : ""} — o Lil Timmy está descansando no Cérebro Offline até recarregar.`,
    "fallback-error": () =>
      "O Gemini teve um erro temporário — usando o Cérebro Offline por enquanto. Tente de novo já já.",
  },
};

export const BRAIN_PILL_TOOLTIPS: Record<
  Language,
  Record<BrainVisualKey, (cooldown: string) => string>
> = {
  en: {
    ai: () => "Gemini AI Brain is active — tap for details",
    offline: () => "Offline mode — tap for details",
    "fallback-offline": () => "No internet connection — tap for details",
    "fallback-invalid-key": () => "Gemini API key was rejected — tap for details",
    "fallback-quota": (time) =>
      `Gemini rate limit cooling down${time ? ` (${time} left)` : ""} — tap for details`,
    "fallback-error": () => "Temporary Gemini AI error — tap for details",
  },
  pt: {
    ai: () => "Cérebro de IA Gemini ativo — toque para detalhes",
    offline: () => "Modo offline — toque para detalhes",
    "fallback-offline": () => "Sem conexão com a internet — toque para detalhes",
    "fallback-invalid-key": () => "Chave da API Gemini recusada — toque para detalhes",
    "fallback-quota": (time) =>
      `Limite do Gemini recarregando${time ? ` (${time} restantes)` : ""} — toque para detalhes`,
    "fallback-error": () => "Erro temporário na IA Gemini — toque para detalhes",
  },
};

export const BRAIN_REPLY_TAG_LABELS: Record<
  Language,
  Record<BrainVisualKey, (cooldown: string) => string>
> = {
  en: {
    ai: () => "AI",
    offline: () => "Offline",
    "fallback-offline": () => "Fallback · No Wi-Fi",
    "fallback-invalid-key": () => "Fallback · Check key",
    "fallback-quota": (time) => (time ? `Fallback · Quota ${time}` : "Fallback · Quota"),
    "fallback-error": () => "Fallback · AI hiccup",
  },
  pt: {
    ai: () => "IA",
    offline: () => "Offline",
    "fallback-offline": () => "Reserva · Sem internet",
    "fallback-invalid-key": () => "Reserva · Ver chave",
    "fallback-quota": (time) => (time ? `Reserva · Limite ${time}` : "Reserva · Limite"),
    "fallback-error": () => "Reserva · Erro IA",
  },
};

export const VOICE_HUD_FALLBACK_LABELS: Record<
  Language,
  Record<"quota" | "offline" | "error", { title: (t: string) => string; detail: (t: string) => string }>
> = {
  en: {
    quota: {
      title: (time) => (time ? `AI Voice Quota (${time})` : "AI Voice Quota Cooling Down"),
      detail: (time) =>
        `Gemini AI Voice hit its rate limit${time ? ` (${time} left)` : ""} — using Browser Voice while it recharges.`,
    },
    offline: {
      title: () => "AI Voice Offline",
      detail: () => "No internet connection — using Browser Voice until Wi-Fi returns.",
    },
    error: {
      title: () => "AI Voice Fallback",
      detail: () =>
        "Gemini AI Voice had a temporary error — using Browser Voice for now. Check Settings → AI.",
    },
  },
  pt: {
    quota: {
      title: (time) => (time ? `Limite da Voz IA (${time})` : "Limite da Voz IA Recarregando"),
      detail: (time) =>
        `A Voz de IA Gemini atingiu o limite${time ? ` (${time} restantes)` : ""} — usando Voz do Navegador enquanto recarrega.`,
    },
    offline: {
      title: () => "Voz IA Sem Internet",
      detail: () => "Sem conexão com a internet — usando Voz do Navegador até o Wi-Fi voltar.",
    },
    error: {
      title: () => "Voz IA em Reserva",
      detail: () =>
        "A Voz de IA Gemini teve um erro temporário — usando Voz do Navegador por enquanto. Confira em Configurações → IA.",
    },
  },
};
