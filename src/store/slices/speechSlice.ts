// Speech & conversation slice: talking, petting, table-edge reactions,
// and streaming replies from the robot's AI brain.

import { parseCommand } from "../../robot/commands.ts";
import { CLIFF_REACTIONS, STRINGS, TOUCH_REACTIONS, pickRandom } from "../../robot/i18n.ts";
import { pickTopicExpression, resolveChatExpression } from "../../robot/topicExpression.ts";
import { IDLE_VOICE_STATE } from "../../robot/voice.ts";
import type { Expression } from "../../types.ts";
import type { RobotStoreContext, RobotStoreState, StoreGet, StoreSet } from "../types.ts";

export type SpeechSlice = Pick<
  RobotStoreState,
  | "expression"
  | "isSpeaking"
  | "speechText"
  | "voiceStatus"
  | "voiceState"
  | "brainQuotaExhausted"
  | "say"
  | "pet"
  | "reactToCliff"
  | "warmUpAudio"
  | "submitText"
>;

export function createSpeechSlice(
  set: StoreSet,
  get: StoreGet,
  ctx: RobotStoreContext
): SpeechSlice {
  const { initialSettings, brain, vision, voice } = ctx;

  return {
    expression: "happy",
    isSpeaking: false,
    speechText: STRINGS[initialSettings.language].greetingBoot(
      initialSettings.robotName,
      initialSettings.ownerName
    ),
    voiceStatus: "",
    voiceState: { ...IDLE_VOICE_STATE },
    brainQuotaExhausted: false,

    say: (text, mood = null) => {
      ctx.abortBrain();
      ctx.setLastSpeechSource("other");
      if (mood) {
        ctx.setExpression(mood, { speechText: text });
      } else {
        set({ speechText: text });
        ctx.scheduleExpressionReset();
      }
      voice.speak(text, get().settings.language);
    },

    pet: (spot) => {
      const { language: lang, ownerName } = get().settings;
      const owner = ownerName || "Buddy";
      const table = TOUCH_REACTIONS[lang];
      const reaction = table[spot] ?? table.head;
      ctx.setExpression(reaction.mood);

      if (spot === "stroke" && ctx.getLastSpeechSource() === "stroke" && voice.isBusy) {
        return;
      }

      ctx.abortBrain();
      ctx.setLastSpeechSource(spot === "stroke" ? "stroke" : "other");

      const lines = reaction.lines.map((line) => line.replace(/\{owner\}/g, owner));
      voice.speakReaction(lines, lang, (chosen) => set({ speechText: chosen }));
    },

    reactToCliff: (side) => {
      const lang = get().settings.language;
      const line = pickRandom(CLIFF_REACTIONS[lang]);
      console.log(`[Cliff:${side}] ${line}`);
      get().say(line, "surprised");
    },

    warmUpAudio: () => {
      voice.warmUpAudio();
    },

    submitText: async (rawText) => {
      const text = rawText.trim();
      if (!text) return;

      voice.warmUpAudio();

      const presets = Object.keys(get().settings.voicePresets);
      const cmd = parseCommand(text, presets);
      if (cmd) {
        await get().runCommand(cmd);
        return;
      }

      const abortController = ctx.startBrainRequest();

      const { language: lang, geminiApiKey: apiKey } = get().settings;
      const aiVoiceReady = voice.isAiVoiceReady();
      let topicMood: Expression | null = pickTopicExpression(text);
      set({ expression: topicMood ?? "thinking", speechText: "..." });

      ctx.setLastSpeechSource("other");
      const streamToken = voice.startStream(lang);
      let showedReplyMood = Boolean(topicMood);
      let brainQuotaExhausted = false;

      const reply = await brain.askStream(text, {
        lang,
        apiKey,
        currentPerson: vision.currentPerson,
        signal: abortController.signal,
        onQuotaExhausted: () => {
          brainQuotaExhausted = true;
          set({ brainQuotaExhausted: true });
          if (!topicMood) set({ expression: "sleepy" });
        },
        onGeminiSuccess: () => {
          set({ brainQuotaExhausted: false });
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
              expression: !topicMood && brainQuotaExhausted ? "sleepy" : (topicMood ?? "happy"),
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
        const finalMood =
          !topicMood && brainQuotaExhausted
            ? "sleepy"
            : (topicMood ?? resolveChatExpression(text, reply));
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
