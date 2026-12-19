// Command slice: turns parsed voice/text commands and quick-action chips
// into robot moves, personal assistant replies, language switches, voice changes, and tricks.

import {
  MAX_TIMER_MS,
  fetchWeatherReply,
  flipCoinReply,
  formatDateReply,
  formatTimeReply,
  formatTimerDuration,
  rollDiceReply,
} from "../../robot/assistant.ts";
import { EXPRESSION_META, FACE_STYLE_LABELS, STRINGS, getVoicePresetMeta } from "../../robot/i18n.ts";
import type { BleMoveCommand } from "../../types.ts";
import { ASSISTANT_STRINGS } from "../../utils/assistantLabels.ts";
import { QUICK_CHIP_PROMPTS } from "../../utils/uiLabels.ts";
import type { RobotStoreContext, RobotStoreState, StoreGet, StoreSet } from "../types.ts";

interface ActiveTimer {
  handle: ReturnType<typeof setTimeout>;
  endsAt: number;
  durationMs: number;
}

const MOVE_TO_BLE: Record<
  "forward" | "backward" | "left" | "right" | "spin" | "dance" | "stop",
  BleMoveCommand
> = {
  forward: "FWD",
  backward: "BACK",
  left: "LEFT",
  right: "RIGHT",
  spin: "SPIN",
  dance: "DANCE",
  stop: "STOP",
};

export type CommandSlice = Pick<
  RobotStoreState,
  "runCommand" | "quickChip" | "selectExpression" | "simEdge" | "simBump"
>;

export function createCommandSlice(
  _set: StoreSet,
  get: StoreGet,
  ctx: RobotStoreContext
): CommandSlice {
  const { ble, ears, vision, voice, applySettings } = ctx;
  let activeTimer: ActiveTimer | null = null;

  const clearActiveTimer = () => {
    if (activeTimer) {
      globalThis.clearTimeout(activeTimer.handle);
      activeTimer = null;
    }
  };

  return {
    runCommand: async (cmd) => {
      ctx.recordInteraction();
      const lang = get().settings.language;
      const S = STRINGS[lang];
      const A = ASSISTANT_STRINGS[lang];

      if (cmd.action === "lang") {
        ctx.abortBrain();
        ctx.setLastSpeechSource("other");
        applySettings((prev) => ({ ...prev, language: cmd.arg }));
        ears.setLanguage(cmd.arg);
        const switched = STRINGS[cmd.arg].langSwitched;
        ctx.setExpression("excited", { speechText: switched });
        voice.speak(switched, cmd.arg);
        return;
      }

      if (cmd.action === "help") {
        get().say(S.help, "happy");
        return;
      }

      if (cmd.action === "who_am_i") {
        const person = vision.currentPerson;
        if (person) get().say(S.whoKnown(person), "happy");
        else get().say(S.whoUnknown, "thinking");
        return;
      }

      if (cmd.action === "sim_cliff") {
        ble.triggerSimCliff("front_both", 2000);
        const res = await ble.sendCommand("FWD");
        if (res !== "cliff") get().say(S.edgeClear, "happy");
        return;
      }

      if (cmd.action === "sim_bump") {
        ble.triggerSimBump("front", 12, 2000);
        const res = await ble.sendCommand("FWD");
        if (res !== "bump") get().say(S.wallClear, "happy");
        return;
      }

      if (cmd.action === "time") {
        const reply = formatTimeReply(lang);
        get().say(reply.text, reply.mood);
        return;
      }

      if (cmd.action === "date") {
        const reply = formatDateReply(lang);
        get().say(reply.text, reply.mood);
        return;
      }

      if (cmd.action === "weather") {
        const homeCity = get().settings.homeCity;
        const displayCity = cmd.arg.city || homeCity || undefined;
        ctx.abortBrain();
        ctx.setExpression("thinking", { speechText: A.weatherChecking(displayCity) });
        const reply = await fetchWeatherReply({
          city: cmd.arg.city,
          homeCity,
          forecast: cmd.arg.forecast,
          lang,
        });
        get().say(reply.text, reply.mood);
        return;
      }

      if (cmd.action === "timer_set") {
        const durationMs = cmd.arg.durationMs;
        if (durationMs < 1000 || durationMs > MAX_TIMER_MS) {
          get().say(A.timerTooLong, "surprised");
          return;
        }
        clearActiveTimer();
        const durationLabel = formatTimerDuration(durationMs, lang);
        const endsAt = Date.now() + durationMs;
        const handle = globalThis.setTimeout(() => {
          activeTimer = null;
          ctx.recordInteraction();
          const currentLang = get().settings.language;
          const doneLabel = formatTimerDuration(durationMs, currentLang);
          get().say(ASSISTANT_STRINGS[currentLang].timerDone(doneLabel), "party");
        }, durationMs);
        activeTimer = { handle, endsAt, durationMs };
        get().say(A.timerSet(durationLabel), "excited");
        return;
      }

      if (cmd.action === "timer_status") {
        if (!activeTimer) {
          get().say(A.timerNoneActive, "thinking");
          return;
        }
        const remainingMs = Math.max(1000, activeTimer.endsAt - Date.now());
        get().say(A.timerRemaining(formatTimerDuration(remainingMs, lang)), "happy");
        return;
      }

      if (cmd.action === "timer_cancel") {
        if (!activeTimer) {
          get().say(A.timerNoneActive, "thinking");
          return;
        }
        clearActiveTimer();
        get().say(A.timerCancelled, "neutral");
        return;
      }

      if (cmd.action === "coin_flip") {
        const reply = flipCoinReply(lang);
        get().say(reply.text, reply.mood);
        return;
      }

      if (cmd.action === "dice_roll") {
        const reply = rollDiceReply(cmd.arg.sides, lang);
        get().say(reply.text, reply.mood);
        return;
      }

      if (cmd.action === "list_voices") {
        const presets = voice.listPresets();
        const list = presets
          .map((p) => {
            const meta = getVoicePresetMeta(p);
            return lang === "pt" ? meta.pt : meta.en;
          })
          .join(", ");
        get().say(S.voicesList(list), "happy");
        return;
      }

      if (cmd.action === "voice") {
        applySettings((prev) => ({ ...prev, voicePreset: cmd.arg }));
        const meta = getVoicePresetMeta(cmd.arg);
        const line = lang === "pt" ? meta.samplePt : meta.sampleEn;
        get().say(line, "happy");
        return;
      }

      if (cmd.action === "face") {
        ctx.setExpression(cmd.arg);
        get().say(S.faceChanged(cmd.arg));
        return;
      }

      if (cmd.action === "face_style") {
        applySettings((prev) => ({ ...prev, faceStyle: cmd.arg }));
        get().say(S.faceStyleChanged(FACE_STYLE_LABELS[lang][cmd.arg]), "excited");
        return;
      }

      if (cmd.action === "stop") {
        await ble.sendCommand("STOP");
        get().say(S.stopped, "neutral");
        return;
      }

      const bleCmd = MOVE_TO_BLE[cmd.action];
      if (bleCmd) {
        ctx.setExpression("excited");
        const res = await ble.sendCommand(bleCmd);
        if (res !== "cliff" && res !== "bump") {
          get().say(S.moveDone(cmd.action), "happy");
        }
      }
    },

    quickChip: (chip) => {
      const lang = get().settings.language;
      void get().submitText(QUICK_CHIP_PROMPTS[lang][chip]);
    },

    selectExpression: (exp) => {
      ctx.recordInteraction();
      const meta = EXPRESSION_META[exp];
      const label = get().settings.language === "pt" ? meta.pt : meta.en;
      ctx.setExpression(exp, { speechText: `${meta.emoji} ${label}` });
    },

    simEdge: () => {
      void get().runCommand({ action: "sim_cliff", arg: "" });
    },

    simBump: () => {
      void get().runCommand({ action: "sim_bump", arg: "" });
    },
  };
}
