// Speech & conversation slice: talking, petting, table-edge reactions,
// and streaming replies from the robot's AI brain.

import { parseCommand } from "../../robot/commands.ts";
import { WAKE_FOLLOWUP_WINDOW_MS, extractWakeCommand } from "../../robot/ears.ts";
import {
  BUMP_REACTIONS,
  CLIFF_REACTIONS,
  STRINGS,
  TOUCH_REACTIONS,
  WAKE_ACKS,
  pickRandom,
} from "../../robot/i18n.ts";
import { pickTopicExpression, resolveChatExpression } from "../../robot/topicExpression.ts";
import { IDLE_VOICE_STATE } from "../../robot/voice.ts";
import type { Expression } from "../../types.ts";
import { isAiBrainActive } from "../../utils/brainDisplay.ts";
import { IDLE_BRAIN_STATE } from "../../utils/brainLabels.ts";
import { isAiVoiceActive } from "../../utils/voiceDisplay.ts";
import type { RobotStoreContext, RobotStoreState, StoreGet, StoreSet } from "../types.ts";

export type SpeechSlice = Pick<
  RobotStoreState,
  | "expression"
  | "isSpeaking"
  | "speechText"
  | "voiceStatus"
  | "voiceState"
  | "brainState"
  | "say"
  | "pet"
  | "reactToCliff"
  | "reactToBump"
  | "warmUpAudio"
  | "submitText"
  | "handleHeardSpeech"
>;

export function createSpeechSlice(
  set: StoreSet,
  get: StoreGet,
  ctx: RobotStoreContext
): SpeechSlice {
  const { initialSettings, initialQuota, brain, vision, voice } = ctx;
  let wakeFollowUpActive = false;
  let wakeFollowUpTimer: ReturnType<typeof setTimeout> | null = null;

  const clearWakeFollowUp = () => {
    wakeFollowUpActive = false;
    if (wakeFollowUpTimer !== null) {
      globalThis.clearTimeout(wakeFollowUpTimer);
      wakeFollowUpTimer = null;
    }
  };

  const openWakeFollowUp = () => {
    clearWakeFollowUp();
    wakeFollowUpActive = true;
    wakeFollowUpTimer = globalThis.setTimeout(() => {
      wakeFollowUpTimer = null;
      wakeFollowUpActive = false;
    }, WAKE_FOLLOWUP_WINDOW_MS);
  };

  const initialBrainCooldown =
    isAiBrainActive(initialSettings) ? initialQuota.brainCooldownEndsAt : undefined;
  const initialVoiceCooldown =
    isAiVoiceActive(initialSettings) ? initialQuota.voiceCooldownEndsAt : undefined;
  const initialOffline =
    typeof navigator !== "undefined" &&
    navigator.onLine === false &&
    isAiBrainActive(initialSettings);

  return {
    expression: initialBrainCooldown || initialVoiceCooldown ? "sleepy" : "happy",
    isSpeaking: false,
    speechText: STRINGS[initialSettings.language].greetingBoot(
      initialSettings.robotName,
      initialSettings.ownerName
    ),
    voiceStatus: "",
    voiceState: initialVoiceCooldown
      ? {
          ...IDLE_VOICE_STATE,
          source: "browser-fallback",
          fallbackReason: "quota",
          cooldownEndsAt: initialVoiceCooldown,
        }
      : { ...IDLE_VOICE_STATE },
    brainState: initialBrainCooldown
      ? {
          ...IDLE_BRAIN_STATE,
          fallbackReason: "quota",
          cooldownEndsAt: initialBrainCooldown,
        }
      : {
          ...IDLE_BRAIN_STATE,
          fallbackReason: initialOffline ? "offline" : null,
        },

    say: (text, mood = null) => {
      ctx.abortBrain();
      ctx.setLastSpeechSource("other");
      const prevBrain = get().brainState;
      const clearedBrain =
        prevBrain.lastReplySource !== null
          ? { ...prevBrain, lastReplySource: null, lastReplyFallbackReason: undefined }
          : prevBrain;
      if (mood) {
        ctx.setExpression(mood, { speechText: text, brainState: clearedBrain });
      } else {
        set({ brainState: clearedBrain });
        ctx.setSpeechText(text);
      }
      voice.speak(text, get().settings.language);
    },

    pet: (spot) => {
      ctx.recordInteraction();
      const { language: lang, ownerName } = get().settings;
      const table = TOUCH_REACTIONS[lang];
      const reaction = table[spot] ?? table.head;
      ctx.setExpression(reaction.mood);

      if (spot === "stroke" && ctx.getLastSpeechSource() === "stroke" && voice.isBusy) {
        return;
      }

      ctx.abortBrain();
      ctx.setLastSpeechSource(spot === "stroke" ? "stroke" : "other");
      const prevBrain = get().brainState;
      if (prevBrain.lastReplySource !== null) {
        set({
          brainState: { ...prevBrain, lastReplySource: null, lastReplyFallbackReason: undefined },
        });
      }

      const lines = reaction.lines.map((line) => line.replace(/\{owner\}/g, ownerName));
      voice.speakReaction(lines, lang, (chosen) => ctx.setSpeechText(chosen));
    },

    reactToCliff: (side) => {
      if (get().isStandby) return;
      const lang = get().settings.language;
      const line = pickRandom(CLIFF_REACTIONS[lang]);
      console.log(`[Cliff:${side}] ${line}`);
      get().say(line, "surprised");
    },

    reactToBump: (side, distanceCm) => {
      if (get().isStandby) return;
      const lang = get().settings.language;
      const line = pickRandom(BUMP_REACTIONS[lang]);
      const dist = typeof distanceCm === "number" ? `:${distanceCm}cm` : "";
      console.log(`[Bump:${side}${dist}] ${line}`);
      get().say(line, "dizzy");
    },

    warmUpAudio: () => {
      voice.warmUpAudio();
    },

    // Filters microphone transcripts so the robot only answers when called by
    // "Hey {robotName}" (or PT-BR "Ei/Oi {robotName}"), or right after waking up.
    handleHeardSpeech: async (rawText) => {
      const text = rawText.trim();
      if (!text) return;

      const { robotName, language } = get().settings;
      const wake = extractWakeCommand(text, robotName);
      if (wake.matched) {
        ctx.recordInteraction();
        clearWakeFollowUp();
        if (wake.command) {
          await get().submitText(wake.command);
        } else {
          openWakeFollowUp();
          get().say(pickRandom(WAKE_ACKS[language]), "surprised");
        }
        return;
      }

      if (wakeFollowUpActive) {
        ctx.recordInteraction();
        clearWakeFollowUp();
        await get().submitText(text);
      }
    },

    submitText: async (rawText) => {
      const text = rawText.trim();
      if (!text) return;

      ctx.recordInteraction();
      voice.warmUpAudio();

      const presets = Object.keys(get().settings.voicePresets);
      const cmd = parseCommand(text, presets);
      if (cmd) {
        await get().runCommand(cmd);
        return;
      }

      const abortController = ctx.startBrainRequest();

      const { language: lang, aiBrainEnabled, geminiApiKey } = get().settings;
      const apiKey = aiBrainEnabled ? geminiApiKey : "";
      const aiVoiceReady = voice.isAiVoiceReady();
      let topicMood: Expression | null = pickTopicExpression(text);
      set({ expression: topicMood ?? "thinking", speechText: "..." });

      ctx.setLastSpeechSource("other");
      const streamToken = voice.startStream(lang);
      let showedReplyMood = Boolean(topicMood);

      const reply = await brain.askStream(text, {
        lang,
        apiKey,
        currentPerson: vision.currentPerson,
        cooldownEndsAt: get().brainState.cooldownEndsAt,
        signal: abortController.signal,
        onGeminiFallback: (reason, cooldownEndsAt) => {
          set((state) => ({
            brainState: {
              ...state.brainState,
              fallbackReason: reason,
              cooldownEndsAt: reason === "quota" ? cooldownEndsAt : undefined,
            },
          }));
          if (reason === "quota") {
            ctx.scheduleQuotaWakeup(cooldownEndsAt);
          }
        },
        onGeminiSuccess: () => {
          set((state) => ({
            brainState: {
              ...state.brainState,
              fallbackReason: null,
              cooldownEndsAt: undefined,
            },
          }));
        },
        onReplySource: (source, fallbackReason) => {
          set((state) => ({
            brainState: {
              ...state.brainState,
              lastReplySource: source,
              lastReplyFallbackReason: fallbackReason,
            },
          }));
        },
        onPartial: (partial) => {
          if (abortController.signal.aborted || !partial) return;
          const prevTopicMood = topicMood;
          if (!topicMood) {
            topicMood = pickTopicExpression(partial);
          }
          if (!showedReplyMood || (!prevTopicMood && topicMood)) {
            showedReplyMood = true;
            set({
              expression: topicMood ?? "happy",
              speechText: partial,
            });
          } else {
            set({ speechText: partial });
          }
        },
        onSentence: (sentence) => {
          if (abortController.signal.aborted) return;
          // Keep Gemini AI Voice in ONE take per reply so character voices stay consistent
          // and don't burn extra TTS quota; browser voices still stream per sentence.
          if (!aiVoiceReady) {
            voice.pushStreamSegment(sentence, lang, streamToken);
          }
        },
      });

      ctx.clearBrainRequest(abortController);
      if (abortController.signal.aborted) return;

      if (reply) {
        const finalMood = topicMood ?? resolveChatExpression(text, reply);
        ctx.setExpression(finalMood, { speechText: reply });
        if (aiVoiceReady) {
          voice.pushStreamSegment(reply, lang, streamToken);
        }
      } else {
        ctx.scheduleExpressionReset();
      }
      voice.finishStream(streamToken);
    },
  };
}
