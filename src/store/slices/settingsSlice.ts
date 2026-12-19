// Settings slice: language, face style, voice presets, debounced pitch previews,
// audio cache, screen timeout, and robot profile fields.

import { DEFAULT_CONFIG } from "../../robot/config.ts";
import { STRINGS, getVoicePresetMeta } from "../../robot/i18n.ts";
import { IDLE_VOICE_STATE } from "../../robot/voice.ts";
import type { Language } from "../../types.ts";
import { isAiBrainActive } from "../../utils/brainDisplay.ts";
import { SETTINGS_LABELS } from "../../utils/settingsLabels.ts";
import type { RobotStoreContext, RobotStoreState, StoreGet, StoreSet } from "../types.ts";

export type SettingsSlice = Pick<
  RobotStoreState,
  | "settings"
  | "availableSystemVoices"
  | "cacheStats"
  | "brainKeyTestStatus"
  | "refreshCacheStats"
  | "clearVoiceCache"
  | "toggleLanguage"
  | "changeLanguage"
  | "selectVoice"
  | "changeFaceStyle"
  | "changeSystemVoice"
  | "changePitchBoost"
  | "changeBrowserPitchBoost"
  | "testBrowserFallbackVoice"
  | "toggleAiBrain"
  | "retryAiBrain"
  | "testAiKey"
  | "syncNetworkOnline"
  | "testOfflineBrain"
  | "toggleAiVoice"
  | "retryAiVoice"
  | "updateName"
  | "updateOwnerName"
  | "updateHomeCity"
  | "updateFaceStyle"
  | "updateEyeColor"
  | "changeScreenAlwaysOn"
  | "updateApiKey"
>;

export function createSettingsSlice(
  set: StoreSet,
  get: StoreGet,
  ctx: RobotStoreContext
): SettingsSlice {
  const { initialSettings, voice, applySettings } = ctx;
  let previewTimer: number | null = null;

  const cancelPendingPreview = () => {
    if (previewTimer !== null) {
      window.clearTimeout(previewTimer);
      previewTimer = null;
    }
  };

  const schedulePreview = (run: () => void) => {
    cancelPendingPreview();
    // Silence whatever voice is currently speaking right away as the slider moves.
    voice.stop();
    previewTimer = window.setTimeout(() => {
      previewTimer = null;
      run();
    }, 450);
  };

  const speakCurrentVoiceSample = (lang: Language, voicePreset: string) => {
    const meta = getVoicePresetMeta(voicePreset);
    const line = lang === "pt" ? meta.samplePt : meta.sampleEn;
    get().say(line, "happy");
  };

  const previewBrowserVoiceSample = (lang: Language, voicePreset: string) => {
    ctx.abortBrain();
    ctx.setLastSpeechSource("other");
    const meta = getVoicePresetMeta(voicePreset);
    const line = lang === "pt" ? meta.samplePt : meta.sampleEn;
    ctx.setExpression("happy", { speechText: line });
    voice.speakBrowserPreview(line, lang);
  };

  return {
    settings: initialSettings,
    availableSystemVoices: voice.getAvailableVoices(initialSettings.language),
    cacheStats: null,
    brainKeyTestStatus: { state: "idle" },

    refreshCacheStats: async () => {
      const stats = await voice.getCacheStats();
      set({ cacheStats: stats });
    },

    clearVoiceCache: async () => {
      await voice.clearAudioCache();
      const stats = await voice.getCacheStats();
      set({ cacheStats: stats });
    },

    toggleLanguage: () => {
      cancelPendingPreview();
      const next: Language = get().settings.language === "pt" ? "en" : "pt";
      void get().runCommand({ action: "lang", arg: next });
    },

    changeLanguage: (lang) => {
      cancelPendingPreview();
      void get().runCommand({ action: "lang", arg: lang });
    },

    selectVoice: (preset) => {
      cancelPendingPreview();
      void get().runCommand({ action: "voice", arg: preset });
    },

    changeFaceStyle: (style) => {
      void get().runCommand({ action: "face_style", arg: style });
    },

    changeSystemVoice: (voiceURI) => {
      cancelPendingPreview();
      const lang = get().settings.language;
      applySettings((prev) => ({
        ...prev,
        systemVoice: { ...prev.systemVoice, [lang]: voiceURI },
      }));
      const match = get().availableSystemVoices.find((v) => v.voiceURI === voiceURI);
      const chosenName = match?.name ?? SETTINGS_LABELS[lang].voice.autoVoice;
      const msg = STRINGS[lang].speakerVoiceChanged(chosenName);
      if (voice.canUseAiVoice()) {
        ctx.setSpeechText(msg);
      } else {
        get().say(msg, "happy");
      }
    },

    changePitchBoost: (boost) => {
      applySettings((prev) => ({ ...prev, voicePitchBoost: boost }));
      schedulePreview(() => {
        const { language: lang, voicePreset } = get().settings;
        speakCurrentVoiceSample(lang, voicePreset);
      });
    },

    changeBrowserPitchBoost: (boost) => {
      applySettings((prev) => ({ ...prev, browserPitchBoost: boost }));
      schedulePreview(() => {
        const { language: lang, voicePreset } = get().settings;
        previewBrowserVoiceSample(lang, voicePreset);
      });
    },

    testBrowserFallbackVoice: () => {
      cancelPendingPreview();
      const { language: lang, voicePreset } = get().settings;
      previewBrowserVoiceSample(lang, voicePreset);
    },

    toggleAiBrain: (enabled) => {
      const next = applySettings((prev) => ({ ...prev, aiBrainEnabled: enabled }));
      const offline =
        enabled &&
        isAiBrainActive(next) &&
        typeof navigator !== "undefined" &&
        navigator.onLine === false;
      set((state) => ({
        brainState: {
          ...state.brainState,
          fallbackReason: offline ? "offline" : null,
          cooldownEndsAt: undefined,
        },
        brainKeyTestStatus: { state: "idle" },
      }));
      ctx.scheduleExpressionReset();
    },

    retryAiBrain: () => {
      set((state) => ({
        brainState: {
          ...state.brainState,
          fallbackReason: null,
          cooldownEndsAt: undefined,
        },
        brainKeyTestStatus: { state: "idle" },
      }));
      ctx.scheduleExpressionReset();
    },

    testAiKey: async () => {
      const apiKey = get().settings.geminiApiKey.trim();
      if (!apiKey) {
        set({ brainKeyTestStatus: { state: "error", reason: "invalid-key" } });
        return;
      }
      set({ brainKeyTestStatus: { state: "testing" } });
      const result = await ctx.brain.testConnection(apiKey);
      if (result.ok) {
        set((state) => ({
          brainKeyTestStatus: { state: "ok" },
          brainState: {
            ...state.brainState,
            fallbackReason: null,
            cooldownEndsAt: undefined,
          },
        }));
      } else {
        const cooldownEndsAt =
          result.reason === "quota" && result.retryAfterMs !== undefined
            ? Date.now() + result.retryAfterMs
            : undefined;
        set((state) => ({
          brainKeyTestStatus: {
            state: "error",
            reason: result.reason,
            cooldownEndsAt,
          },
          brainState: {
            ...state.brainState,
            fallbackReason: result.reason,
            cooldownEndsAt,
          },
        }));
        if (result.reason === "quota") {
          ctx.scheduleQuotaWakeup(cooldownEndsAt);
        }
      }
      ctx.scheduleExpressionReset();
    },

    syncNetworkOnline: (isOnline) => {
      const { settings, brainState } = get();
      if (!isAiBrainActive(settings)) return;
      if (!isOnline) {
        if (brainState.fallbackReason !== "offline") {
          set({
            brainState: {
              ...brainState,
              fallbackReason: "offline",
              cooldownEndsAt: undefined,
            },
          });
        }
      } else if (brainState.fallbackReason === "offline") {
        set({
          brainState: {
            ...brainState,
            fallbackReason: null,
            cooldownEndsAt: undefined,
          },
        });
      }
    },

    testOfflineBrain: () => {
      const lang = get().settings.language;
      const sampleQuery = lang === "pt" ? "me conta uma curiosidade" : "tell me a fact";
      const reply = ctx.brain.askOffline(sampleQuery, lang, ctx.vision.currentPerson);
      get().say(reply, "excited");
    },

    toggleAiVoice: (enabled) => {
      cancelPendingPreview();
      const lang = get().settings.language;
      const nextSettings = applySettings((prev) => ({ ...prev, aiVoiceEnabled: enabled }));
      speakCurrentVoiceSample(lang, nextSettings.voicePreset);
    },

    retryAiVoice: () => {
      cancelPendingPreview();
      voice.clearRateLimitCooldown();
      set((state) => ({
        brainState: {
          ...state.brainState,
          fallbackReason:
            state.brainState.fallbackReason === "quota" ? null : state.brainState.fallbackReason,
          cooldownEndsAt:
            state.brainState.fallbackReason === "quota" ? undefined : state.brainState.cooldownEndsAt,
        },
      }));
      const { language: lang, voicePreset } = get().settings;
      speakCurrentVoiceSample(lang, voicePreset);
    },

    updateName: (name) => {
      applySettings((prev) => ({ ...prev, robotName: name.trim() || DEFAULT_CONFIG.robotName }));
    },

    updateOwnerName: (owner) => {
      applySettings((prev) => ({ ...prev, ownerName: owner.trim() || DEFAULT_CONFIG.ownerName }));
    },

    updateHomeCity: (city) => {
      applySettings((prev) => ({ ...prev, homeCity: city.trim().slice(0, 48) }));
    },

    updateFaceStyle: (faceStyle) => {
      applySettings((prev) => ({ ...prev, faceStyle }));
    },

    updateEyeColor: (eyeColor) => {
      applySettings((prev) => ({ ...prev, eyeColor }));
    },

    changeScreenAlwaysOn: (screenAlwaysOnMinutes) => {
      ctx.recordInteraction();
      applySettings((prev) => ({ ...prev, screenAlwaysOnMinutes }));
    },

    updateApiKey: (geminiApiKey) => {
      applySettings((prev) => ({ ...prev, geminiApiKey }));
      set((state) => ({
        brainState: {
          ...state.brainState,
          fallbackReason: null,
          cooldownEndsAt: undefined,
        },
        voiceState: {
          ...IDLE_VOICE_STATE,
          voiceLabel: state.voiceState.voiceLabel,
        },
        brainKeyTestStatus: { state: "idle" },
      }));
      ctx.scheduleExpressionReset();
    },
  };
}
