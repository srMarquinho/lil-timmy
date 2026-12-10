// Settings slice: language, face style, voice presets, debounced pitch previews,
// audio cache, screen timeout, and robot profile fields.

import { DEFAULT_CONFIG } from "../../robot/config.ts";
import { STRINGS, getVoicePresetMeta } from "../../robot/i18n.ts";
import type { Language } from "../../types.ts";
import { SETTINGS_LABELS } from "../../utils/settingsLabels.ts";
import type { RobotStoreContext, RobotStoreState, StoreGet, StoreSet } from "../types.ts";

export type SettingsSlice = Pick<
  RobotStoreState,
  | "settings"
  | "availableSystemVoices"
  | "cacheStats"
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
  | "testOfflineBrain"
  | "toggleAiVoice"
  | "retryAiVoice"
  | "updateName"
  | "updateOwnerName"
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
  const previewTimers: Partial<Record<"ai" | "browser", number>> = {};

  const schedulePreview = (key: "ai" | "browser", run: () => void) => {
    const existing = previewTimers[key];
    if (existing !== undefined) {
      window.clearTimeout(existing);
    }
    previewTimers[key] = window.setTimeout(() => {
      delete previewTimers[key];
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
      const next: Language = get().settings.language === "pt" ? "en" : "pt";
      void get().runCommand({ action: "lang", arg: next });
    },

    changeLanguage: (lang) => {
      void get().runCommand({ action: "lang", arg: lang });
    },

    selectVoice: (preset) => {
      void get().runCommand({ action: "voice", arg: preset });
    },

    changeFaceStyle: (style) => {
      void get().runCommand({ action: "face_style", arg: style });
    },

    changeSystemVoice: (voiceURI) => {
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
      schedulePreview("ai", () => {
        const { language: lang, voicePreset } = get().settings;
        speakCurrentVoiceSample(lang, voicePreset);
      });
    },

    changeBrowserPitchBoost: (boost) => {
      applySettings((prev) => ({ ...prev, browserPitchBoost: boost }));
      schedulePreview("browser", () => {
        const { language: lang, voicePreset } = get().settings;
        previewBrowserVoiceSample(lang, voicePreset);
      });
    },

    testBrowserFallbackVoice: () => {
      const { language: lang, voicePreset } = get().settings;
      previewBrowserVoiceSample(lang, voicePreset);
    },

    toggleAiBrain: (enabled) => {
      applySettings((prev) => ({ ...prev, aiBrainEnabled: enabled }));
      set({ brainQuotaExhausted: false });
      ctx.scheduleExpressionReset();
    },

    retryAiBrain: () => {
      set({ brainQuotaExhausted: false });
      ctx.scheduleExpressionReset();
    },

    testOfflineBrain: () => {
      const lang = get().settings.language;
      const sampleQuery = lang === "pt" ? "me conta uma curiosidade" : "tell me a fact";
      const reply = ctx.brain.askOffline(sampleQuery, lang, ctx.vision.currentPerson);
      get().say(reply, "excited");
    },

    toggleAiVoice: (enabled) => {
      const lang = get().settings.language;
      const nextSettings = applySettings((prev) => ({ ...prev, aiVoiceEnabled: enabled }));
      speakCurrentVoiceSample(lang, nextSettings.voicePreset);
    },

    retryAiVoice: () => {
      voice.clearRateLimitCooldown();
      set({ brainQuotaExhausted: false });
      const { language: lang, voicePreset } = get().settings;
      speakCurrentVoiceSample(lang, voicePreset);
    },

    updateName: (name) => {
      applySettings((prev) => ({ ...prev, robotName: name.trim() || DEFAULT_CONFIG.robotName }));
    },

    updateOwnerName: (owner) => {
      applySettings((prev) => ({ ...prev, ownerName: owner.trim() || DEFAULT_CONFIG.ownerName }));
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
      set({ brainQuotaExhausted: false });
      ctx.scheduleExpressionReset();
    },
  };
}
