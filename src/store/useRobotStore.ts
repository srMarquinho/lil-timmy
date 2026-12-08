// Shared Zustand store ("bulletin board") for the robot's state & actions.
// Every component's presenter reads only the pieces it cares about, while
// hardware & browser controllers (Brain, Voice, Ears, BLEBody, Vision) stay
// neatly tucked away here and the actions live in small slice files.

import { create } from "zustand";
import { BLEBody } from "../robot/ble.ts";
import { Brain } from "../robot/brain.ts";
import { loadSettings, saveSettings } from "../robot/config.ts";
import { Ears } from "../robot/ears.ts";
import { STRINGS } from "../robot/i18n.ts";
import { Vision } from "../robot/vision.ts";
import {
  Voice,
  isQuotaExhaustedStatus,
  isVoiceQuotaExhausted,
} from "../robot/voice.ts";
import type { Expression, RobotSettings } from "../types.ts";
import { createCommandSlice } from "./slices/commandSlice.ts";
import { createHardwareSlice } from "./slices/hardwareSlice.ts";
import { createSettingsSlice } from "./slices/settingsSlice.ts";
import { createSpeechSlice } from "./slices/speechSlice.ts";
import type { RobotStoreContext, RobotStoreState, SpeechSource } from "./types.ts";

export type { RobotStoreState } from "./types.ts";

export const DEFAULT_EXPRESSION: Expression = "happy";
export const EXPRESSION_RESET_DELAY_MS = 8_000;

// When the robot finishes an action and relaxes, it goes back to happy —
// or sleepy if Gemini AI ran out of quota ("no more AI").
export function getRestingExpression(
  state: Pick<RobotStoreState, "brainQuotaExhausted" | "voiceStatus"> &
    Partial<Pick<RobotStoreState, "voiceState">>
): Expression {
  return state.brainQuotaExhausted ||
    isVoiceQuotaExhausted(state.voiceState) ||
    isQuotaExhaustedStatus(state.voiceStatus)
    ? "sleepy"
    : DEFAULT_EXPRESSION;
}

export const useRobotStore = create<RobotStoreState>((set, get) => {
  const initialSettings = loadSettings();

  // Imperative hardware & browser controllers (non-reactive)
  const brain = new Brain(initialSettings);
  const vision = new Vision();
  let brainAbort: AbortController | null = null;
  let lastSpeechSource: SpeechSource = null;
  let expressionResetTimer: ReturnType<typeof setTimeout> | null = null;

  const cancelExpressionReset = () => {
    if (expressionResetTimer !== null) {
      globalThis.clearTimeout(expressionResetTimer);
      expressionResetTimer = null;
    }
  };

  const scheduleExpressionReset = () => {
    cancelExpressionReset();
    const state = get();
    if (!state) return;
    // Keep the current face and caption while the robot is still talking or thinking.
    if (state.isSpeaking || brainAbort !== null) return;
    if (state.expression === getRestingExpression(state) && !state.speechText) return;

    expressionResetTimer = globalThis.setTimeout(() => {
      expressionResetTimer = null;
      const latest = get();
      if (!latest || latest.isSpeaking || brainAbort !== null) return;
      const target = getRestingExpression(latest);
      if (latest.expression !== target || latest.speechText !== "") {
        set({ expression: target, speechText: "" });
      }
    }, EXPRESSION_RESET_DELAY_MS);
  };

  const setExpression = (expression: Expression, extra?: Partial<RobotStoreState>) => {
    if (extra) {
      set({ ...extra, expression });
    } else {
      set({ expression });
    }
    scheduleExpressionReset();
  };

  const setSpeechText = (speechText: string) => {
    set({ speechText });
    scheduleExpressionReset();
  };

  const ears = new Ears(
    (heard) => {
      void get().handleHeardSpeech(heard);
    },
    (listening) => set({ isListening: listening }),
    (kind) => {
      const strings = STRINGS[get().settings.language];
      const speechText =
        kind === "not-allowed"
          ? strings.micNotAllowed
          : kind === "no-mic"
            ? strings.micNoDevice
            : kind === "network"
              ? strings.micNetwork
              : strings.micFailed;
      setSpeechText(speechText);
    }
  );
  ears.setLanguage(initialSettings.language);

  const voice = new Voice(
    initialSettings,
    (speaking) => {
      if (!get()) return;
      set({ isSpeaking: speaking });
      ears.setMutedForSpeech(speaking);
      if (speaking) {
        cancelExpressionReset();
      } else {
        scheduleExpressionReset();
      }
    },
    () => {
      const state = get();
      if (!state) return;
      set({ availableSystemVoices: voice.getAvailableVoices(state.settings.language) });
    },
    undefined,
    {
      onStateChange: (voiceState) => {
        const state = get();
        if (!state) return;
        set({ voiceState, voiceStatus: voiceState.statusText });
        if (
          isVoiceQuotaExhausted(voiceState) ||
          isQuotaExhaustedStatus(voiceState.statusText)
        ) {
          if (["happy", "neutral", "thinking"].includes(state.expression)) {
            set({ expression: "sleepy" });
            scheduleExpressionReset();
          } else {
            // Keep the active action face for a moment, then drift to sleepy.
            scheduleExpressionReset();
          }
        } else {
          scheduleExpressionReset();
        }
      },
    }
  );

  const ble = new BLEBody({
    onCliff: (side) => get().reactToCliff(side),
    onTouch: (spot) => get().pet(spot),
    onStatusChange: (connected) => set({ bleConnected: connected }),
  });

  const applySettings = (updater: (prev: RobotSettings) => RobotSettings): RobotSettings => {
    const prev = get().settings;
    const next = updater(prev);
    brain.updateSettings(next);
    voice.updateSettings(next);
    saveSettings(next);
    if (next.language !== prev.language) {
      set({
        settings: next,
        availableSystemVoices: voice.getAvailableVoices(next.language),
      });
    } else {
      set({ settings: next });
    }
    return next;
  };

  const ctx: RobotStoreContext = {
    initialSettings,
    brain,
    vision,
    ears,
    voice,
    ble,
    applySettings,
    abortBrain: () => {
      brainAbort?.abort();
      brainAbort = null;
    },
    startBrainRequest: () => {
      brainAbort?.abort();
      cancelExpressionReset();
      const controller = new AbortController();
      brainAbort = controller;
      return controller;
    },
    clearBrainRequest: (controller) => {
      if (brainAbort === controller) {
        brainAbort = null;
      }
    },
    getLastSpeechSource: () => lastSpeechSource,
    setLastSpeechSource: (source) => {
      lastSpeechSource = source;
    },
    setExpression,
    setSpeechText,
    scheduleExpressionReset,
    cancelExpressionReset,
  };

  return {
    ...createSettingsSlice(set, get, ctx),
    ...createSpeechSlice(set, get, ctx),
    ...createCommandSlice(set, get, ctx),
    ...createHardwareSlice(set, get, ctx),
  };
});
