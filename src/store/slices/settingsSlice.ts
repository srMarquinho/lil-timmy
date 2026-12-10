// Settings slice: drawer visibility, language, face style/expressions,
// voice presets, pitch preview, audio cache, and robot profile fields.

import { DEFAULT_CONFIG } from "../../robot/config.ts";
import { EXPRESSION_META, STRINGS, getVoicePresetMeta } from "../../robot/i18n.ts";
import type { Language } from "../../types.ts";
import { SETTINGS_LABELS } from "../../utils/uiLabels.ts";
import type { RobotStoreContext, RobotStoreState, StoreGet, StoreSet } from "../types.ts";

export type SettingsSlice = Pick<
  RobotStoreState,
  | "settings"
  | "drawerOpen"
  | "availableSystemVoices"
  | "cacheStats"
  | "refreshCacheStats"
  | "clearVoiceCache"
  | "openSettings"
  | "closeSettings"
  | "toggleLanguage"
  | "changeLanguage"
  | "selectExpression"
  | "selectVoice"
  | "changeFaceStyle"
  | "changeSystemVoice"
  | "changePitchBoost"
  | "changeBrowserPitchBoost"
  | "testBrowserFallbackVoice"
  | "toggleAiVoice"
  | "retryAiVoice"
  | "updateName"
  | "updateOwnerName"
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
  let pitchPreviewTimer: number | null = null;
  let browserPitchPreviewTimer: number | null = null;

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
    drawerOpen: false,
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

    openSettings: () => {
      ctx.recordInteraction();
      set({ drawerOpen: true });
    },
    closeSettings: () => set({ drawerOpen: false }),

    toggleLanguage: () => {
      const next: Language = get().settings.language === "pt" ? "en" : "pt";
      void get().runCommand({ action: "lang", arg: next });
    },

    changeLanguage: (lang) => {
      void get().runCommand({ action: "lang", arg: lang });
    },

    selectExpression: (exp) => {
      ctx.recordInteraction();
      const meta = EXPRESSION_META[exp];
      const label = get().settings.language === "pt" ? meta.pt : meta.en;
      ctx.setExpression(exp, { speechText: `${meta.emoji} ${label}` });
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
      const chosenName = match?.name ?? SETTINGS_LABELS[lang].autoVoiceLabel;
      const msg = STRINGS[lang].speakerVoiceChanged(chosenName);
      if (voice.canUseAiVoice()) {
        ctx.setSpeechText(msg);
      } else {
        get().say(msg, "happy");
      }
    },

    changePitchBoost: (boost) => {
      applySettings((prev) => ({ ...prev, voicePitchBoost: boost }));
      if (pitchPreviewTimer !== null) {
        window.clearTimeout(pitchPreviewTimer);
      }
      pitchPreviewTimer = window.setTimeout(() => {
        pitchPreviewTimer = null;
        const { language: lang, voicePreset } = get().settings;
        speakCurrentVoiceSample(lang, voicePreset);
      }, 450);
    },

    changeBrowserPitchBoost: (boost) => {
      applySettings((prev) => ({ ...prev, browserPitchBoost: boost }));
      if (browserPitchPreviewTimer !== null) {
        window.clearTimeout(browserPitchPreviewTimer);
      }
      browserPitchPreviewTimer = window.setTimeout(() => {
        browserPitchPreviewTimer = null;
        const { language: lang, voicePreset } = get().settings;
        previewBrowserVoiceSample(lang, voicePreset);
      }, 450);
    },

    testBrowserFallbackVoice: () => {
      const { language: lang, voicePreset } = get().settings;
      previewBrowserVoiceSample(lang, voicePreset);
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
