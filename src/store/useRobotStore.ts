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
import { loadQuotaCooldowns, saveQuotaCooldowns } from "../robot/quotaStorage.ts";
import { Vision } from "../robot/vision.ts";
import { Voice } from "../robot/voice.ts";
import type { Expression, RobotSettings } from "../types.ts";
import { resolveAiStatus } from "../utils/brainDisplay.ts";
import { MIC_ERROR_STRING_KEY } from "../utils/uiLabels.ts";
import { createCommandSlice } from "./slices/commandSlice.ts";
import { createHardwareSlice } from "./slices/hardwareSlice.ts";
import { createSettingsSlice } from "./slices/settingsSlice.ts";
import { createSpeechSlice } from "./slices/speechSlice.ts";
import { createUiSlice } from "./slices/uiSlice.ts";
import type { RobotStoreContext, RobotStoreState, SpeechSource } from "./types.ts";

export type { RobotStoreState } from "./types.ts";

export const DEFAULT_EXPRESSION: Expression = "happy";
export const EXPRESSION_RESET_DELAY_MS = 8_000;
// After 2.5 minutes without talking or interacting, Lil Timmy enters quiet
// standby mode and munches doughnuts on his screen.
export const STANDBY_DELAY_MS = 150_000;

// When the robot finishes an action and relaxes, it goes back to happy —
// or sleepy ONLY while Gemini AI (Brain or Voice) is cooling down from a quota / rate limit,
// derived from the single resolveAiStatus() source of truth.
export function getRestingExpression(
  state: Pick<RobotStoreState, "brainState" | "voiceStatus"> &
    Partial<Pick<RobotStoreState, "voiceState" | "settings">>,
  nowMs = Date.now()
): Expression {
  return resolveAiStatus(state, nowMs).isQuotaCoolingDown ? "sleepy" : DEFAULT_EXPRESSION;
}

export const useRobotStore = create<RobotStoreState>((set, get) => {
  const initialSettings = loadSettings();
  const initialQuota = loadQuotaCooldowns();

  // Imperative hardware & browser controllers (non-reactive)
  const brain = new Brain(initialSettings);
  const vision = new Vision();
  let brainAbort: AbortController | null = null;
  let lastSpeechSource: SpeechSource = null;
  let expressionResetTimer: ReturnType<typeof setTimeout> | null = null;
  let standbyTimer: ReturnType<typeof setTimeout> | null = null;
  let quotaWakeupTimer: ReturnType<typeof setTimeout> | null = null;

  const cancelExpressionReset = () => {
    if (expressionResetTimer !== null) {
      globalThis.clearTimeout(expressionResetTimer);
      expressionResetTimer = null;
    }
  };

  const cancelStandbyTimer = () => {
    if (standbyTimer !== null) {
      globalThis.clearTimeout(standbyTimer);
      standbyTimer = null;
    }
  };

  const cancelQuotaWakeup = () => {
    if (quotaWakeupTimer !== null) {
      globalThis.clearTimeout(quotaWakeupTimer);
      quotaWakeupTimer = null;
    }
  };

  const enterStandby = () => {
    cancelStandbyTimer();
    cancelExpressionReset();
    brainAbort?.abort();
    brainAbort = null;
    const prevBrain = get().brainState;
    set({
      isStandby: true,
      drawerOpen: false,
      remoteOpen: false,
      speechText: "",
      brainState: {
        ...prevBrain,
        lastReplySource: null,
        lastReplyFallbackReason: undefined,
      },
    });
    voice.stop();
    if (ble.connected) {
      void ble.sendCommand("STOP");
    }
  };

  const scheduleStandby = () => {
    cancelStandbyTimer();
    const state = get();
    if (!state) return;
    // Wait until Lil Timmy finishes talking or thinking before starting the standby clock.
    if (state.isStandby || state.isSpeaking || brainAbort !== null) return;

    standbyTimer = globalThis.setTimeout(() => {
      standbyTimer = null;
      const latest = get();
      if (!latest || latest.isSpeaking || brainAbort !== null) return;
      enterStandby();
    }, STANDBY_DELAY_MS);
  };

  const scheduleExpressionReset = () => {
    cancelExpressionReset();
    const state = get();
    if (!state) return;
    // Keep the current face and caption while the robot is still talking, thinking, or in standby.
    if (state.isSpeaking || state.isStandby || brainAbort !== null) return;
    if (state.expression === getRestingExpression(state) && !state.speechText) return;

    expressionResetTimer = globalThis.setTimeout(() => {
      expressionResetTimer = null;
      const latest = get();
      if (!latest || latest.isSpeaking || latest.isStandby || brainAbort !== null) return;
      const target = getRestingExpression(latest);
      if (
        latest.expression !== target ||
        latest.speechText !== "" ||
        latest.brainState.lastReplySource !== null
      ) {
        set({
          expression: target,
          speechText: "",
          brainState: {
            ...latest.brainState,
            lastReplySource: null,
            lastReplyFallbackReason: undefined,
          },
        });
      }
    }, EXPRESSION_RESET_DELAY_MS);
  };

  // Automatically wake Lil Timmy from his sleepy quota face once the cooldown expires!
  const scheduleQuotaWakeup = (cooldownEndsAt?: number) => {
    cancelQuotaWakeup();
    if (!cooldownEndsAt) return;
    const delayMs = cooldownEndsAt - Date.now();
    if (delayMs <= 0) return;
    quotaWakeupTimer = globalThis.setTimeout(() => {
      quotaWakeupTimer = null;
      const latest = get();
      if (!latest) return;
      const now = Date.now();
      const brainExpired =
        latest.brainState.fallbackReason === "quota" &&
        latest.brainState.cooldownEndsAt !== undefined &&
        latest.brainState.cooldownEndsAt <= now;
      const nextBrainState = brainExpired
        ? { ...latest.brainState, fallbackReason: null, cooldownEndsAt: undefined }
        : latest.brainState;
      const nextState = { ...latest, brainState: nextBrainState };
      if (brainExpired) {
        set({ brainState: nextBrainState });
      }
      if (!latest.isSpeaking && !latest.isStandby && brainAbort === null) {
        const target = getRestingExpression(nextState, now);
        if (latest.expression === "sleepy" && target !== "sleepy") {
          set({ expression: target });
        }
      }
    }, delayMs + 50);
  };

  const recordInteraction = () => {
    const state = get();
    if (state?.isStandby) {
      set({
        isStandby: false,
        expression: DEFAULT_EXPRESSION,
        speechText: "",
        interactionCount: state.interactionCount + 1,
      });
    } else if (state) {
      set({ interactionCount: state.interactionCount + 1 });
    }
    if (expressionResetTimer === null) {
      scheduleExpressionReset();
    }
    scheduleStandby();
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
      setSpeechText(strings[MIC_ERROR_STRING_KEY[kind]]);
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
        cancelStandbyTimer();
      } else {
        scheduleExpressionReset();
        scheduleStandby();
      }
    },
    () => {
      const state = get();
      if (!state) return;
      set({ availableSystemVoices: voice.getAvailableVoices(state.settings.language) });
    },
    undefined,
    {
      // Voice cooldown lives in Zustand (single source of truth) rather than a private duplicate field
      cooldownStore: {
        get: () => get()?.voiceState.cooldownEndsAt ?? initialQuota.voiceCooldownEndsAt ?? 0,
        set: (untilMs) => {
          const state = get();
          if (!state) return;
          const nextCooldown = untilMs > Date.now() ? untilMs : undefined;
          set({
            voiceState: {
              ...state.voiceState,
              cooldownEndsAt: nextCooldown,
            },
          });
        },
      },
      onStateChange: (voiceState) => {
        const state = get();
        if (!state) return;
        set({ voiceState, voiceStatus: voiceState.statusText });
        if (voiceState.fallbackReason === "quota" && voiceState.cooldownEndsAt) {
          scheduleQuotaWakeup(voiceState.cooldownEndsAt);
        }
        // Never snap to sleepy mid-speech; scheduleExpressionReset() waits until
        // speaking finishes and then drifts to sleepy if quota is exhausted.
        scheduleExpressionReset();
      },
    }
  );

  const ble = new BLEBody({
    onCliff: (side) => get().reactToCliff(side),
    onBump: (side, distanceCm) => get().reactToBump(side, distanceCm),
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
    initialQuota,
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
      cancelStandbyTimer();
      const controller = new AbortController();
      brainAbort = controller;
      return controller;
    },
    clearBrainRequest: (controller) => {
      if (brainAbort === controller) {
        brainAbort = null;
        scheduleStandby();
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
    scheduleQuotaWakeup,
    recordInteraction,
  };

  const initialSliceState = {
    isStandby: false,
    interactionCount: 0,
    recordInteraction,
    enterStandby,
    ...createUiSlice(set, ctx),
    ...createSettingsSlice(set, get, ctx),
    ...createSpeechSlice(set, get, ctx),
    ...createCommandSlice(set, get, ctx),
    ...createHardwareSlice(set, get, ctx),
  };

  // If a persisted quota cooldown was restored on boot, schedule its automatic wake-up timer
  const bootStatus = resolveAiStatus(initialSliceState);
  if (bootStatus.nextCooldownEndsAt) {
    scheduleQuotaWakeup(bootStatus.nextCooldownEndsAt);
  }

  return initialSliceState;
});

// Single persistence bridge: whenever Zustand's cooldown timestamps change,
// mirror them to localStorage so reloads keep the countdown & skip wasted 429 calls.
useRobotStore.subscribe((state, prevState) => {
  if (
    state.brainState.cooldownEndsAt !== prevState.brainState.cooldownEndsAt ||
    state.voiceState.cooldownEndsAt !== prevState.voiceState.cooldownEndsAt
  ) {
    saveQuotaCooldowns({
      brainCooldownEndsAt: state.brainState.cooldownEndsAt,
      voiceCooldownEndsAt: state.voiceState.cooldownEndsAt,
    });
  }
});
