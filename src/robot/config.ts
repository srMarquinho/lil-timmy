// Default robot settings (safe to customize in Mission 0 & Mission 2!).
// Family keys and face photos are stored ONLY in the robot's localStorage.

import type { FaceStyle, RobotSettings } from "../types.ts";
import { FACE_STYLES } from "./i18n.ts";

export const STORAGE_KEY = "homemade_robot_settings_v1";

export const DEFAULT_CONFIG: RobotSettings = {
  robotName: "Lil Timmy",
  ownerName: "Luca",
  language: "en",
  faceStyle: "cozmo",
  eyeColor: "#50d2ff",
  bgColor: "#121622",
  blinkIntervalMs: 3500,
  voicePreset: "normal",
  systemVoice: { en: "", pt: "" },
  aiVoiceEnabled: true,
  voicePitchBoost: 1.0,
  browserPitchBoost: 1.0,
  geminiModel: "gemini-3.5-flash-lite",
  geminiApiKey: "",
  personality: {
    likes: [
      "having friendly chats",
      "telling silly jokes",
      "gentle strokes from its best friend",
      "being a loyal robot pet",
      "ramen & big adventures",
    ],
    likesPt: [
      "bater papo amigável",
      "contar piadas engraçadas",
      "carinhos gostosos do seu melhor amigo",
      "ser um pet robô fiel",
      "lámen e grandes aventuras",
    ],
    style:
      "energetic, bold, loyal, goofy, big-hearted, never-give-up Naruto-style buddy who loves chatting and telling jokes and speaks in short punchy sentences without repeating catchphrases or robotic beep-boop sounds",
  },
  // Pitch: 0.1 to 2.0 (1.0 is normal). Rate: 0.5 to 2.0 (1.0 is normal).
  // geminiVoice + stylePrompt + audioFx power true 10-year-old boy acoustics at normal speed!
  voicePresets: {
    normal: {
      pitch: 1.62,
      rate: 1.02,
      geminiVoice: "Puck",
      stylePrompt:
        "Energetic, upbeat, bold, big-hearted anime boy hero (Naruto style!) — warm, determined, bouncy energy",
      audioFx: { pitchShift: 1.42, speed: 1.0, kidBright: true },
    },
    gumball: {
      pitch: 1.72,
      rate: 1.16,
      geminiVoice: "Puck",
      stylePrompt:
        "Perform as a hyper, overly dramatic, fast-talking, cheeky 12-year-old cartoon blue cat boy (Gumball Watterson style!). Start excited, do sudden comedic voice cracks and dramatic emphasis on big words, sound silly, expressive, and full of cartoon mischief!",
      audioFx: { pitchShift: 1.44, speed: 1.1, kidBright: true },
    },
    richard: {
      pitch: 0.62,
      rate: 0.84,
      geminiVoice: "Umbriel",
      stylePrompt:
        "Perform as a huge, goofy, super lovable, lazy-cheerful cartoon pink bunny dad (Richard Watterson style!). Talk with a slow, dopey, big silly grin, draw out words like 'uhhhhh' and 'ooooh', giggle goofily, and sound hilariously obsessed with donuts, snacks, and couch naps!",
      audioFx: { pitchShift: 0.78, speed: 0.86, kidBright: false, warmBass: true },
    },
    robot: {
      pitch: 1.45,
      rate: 0.96,
      geminiVoice: "Puck",
      stylePrompt:
        "Silly, lovable cartoon robot buddy with crisp, punchy, bouncy staccato energy",
      audioFx: { pitchShift: 1.38, speed: 1.0, metallic: true, kidBright: true },
    },
    chipmunk: {
      pitch: 1.92,
      rate: 1.24,
      geminiVoice: "Puck",
      stylePrompt: "Super giggly, squeaky, excited cartoon chipmunk",
      audioFx: { pitchShift: 1.68, speed: 1.16, kidBright: true },
    },
    giant: {
      pitch: 0.82,
      rate: 0.84,
      geminiVoice: "Algenib",
      stylePrompt: "Goofy, warm-hearted cartoon giant with a huge playful booming laugh",
      audioFx: {
        pitchShift: 0.82,
        speed: 0.9,
        echoDelaySec: 0.16,
        echoFeedback: 0.22,
        echoWet: 0.26,
        kidBright: false,
      },
    },
    whisper: {
      pitch: 1.58,
      rate: 0.92,
      volume: 0.62,
      geminiVoice: "Enceladus",
      stylePrompt: "Sneaky, giggling secret-agent whisper sharing a cool secret",
      audioFx: { pitchShift: 1.4, speed: 0.95, kidBright: true },
    },
    ninja: {
      pitch: 1.6,
      rate: 1.1,
      geminiVoice: "Fenrir",
      stylePrompt:
        "Fired-up, bold, upbeat anime ninja hero boy (Naruto-style!) — punchy and determined",
      audioFx: { pitchShift: 1.44, speed: 1.06, kidBright: true },
    },
    alien: {
      pitch: 1.68,
      rate: 0.96,
      geminiVoice: "Puck",
      stylePrompt: "Goofy, curious little cartoon space alien visiting Earth to play",
      audioFx: { pitchShift: 1.46, speed: 0.98, alienWobble: true, kidBright: true },
    },
    pirate: {
      pitch: 1.42,
      rate: 0.98,
      geminiVoice: "Puck",
      stylePrompt:
        "Playful, funny cartoon pirate boy doing a jolly 'arrgh' treasure-hunt swagger",
      audioFx: { pitchShift: 1.32, speed: 0.98, kidBright: true },
    },
    baby: {
      pitch: 1.88,
      rate: 1.04,
      geminiVoice: "Leda",
      stylePrompt: "Tiny, adorable, giggly cartoon baby with cute bouncy singsong",
      audioFx: { pitchShift: 1.36, speed: 0.98, kidBright: true },
    },
    dino: {
      pitch: 0.74,
      rate: 0.82,
      geminiVoice: "Algenib",
      stylePrompt: "Playful cartoon T-Rex buddy stomping around and roaring happily",
      audioFx: {
        pitchShift: 0.76,
        speed: 0.88,
        echoDelaySec: 0.14,
        echoFeedback: 0.2,
        echoWet: 0.25,
        kidBright: false,
      },
    },
    turbo: {
      pitch: 1.66,
      rate: 1.42,
      geminiVoice: "Sadachbia",
      stylePrompt: "Super hyped, mega-excited cartoon boy zooming around on rocket skates",
      audioFx: { pitchShift: 1.46, speed: 1.26, kidBright: true },
    },
    sloth: {
      pitch: 1.46,
      rate: 0.7,
      geminiVoice: "Umbriel",
      stylePrompt: "Silly, super chill, slow-motion sleepy cartoon sloth",
      audioFx: { pitchShift: 1.32, speed: 0.72, kidBright: true },
    },
    ghost: {
      pitch: 1.62,
      rate: 0.84,
      volume: 0.82,
      geminiVoice: "Enceladus",
      stylePrompt:
        "Goofy, floating, playful cartoon ghost boy trying to spook friends and giggling",
      audioFx: {
        pitchShift: 1.42,
        speed: 0.92,
        echoDelaySec: 0.2,
        echoFeedback: 0.4,
        echoWet: 0.42,
        kidBright: true,
      },
    },
    hero: {
      pitch: 1.5,
      rate: 1.04,
      geminiVoice: "Achird",
      stylePrompt: "Brave, triumphant, upbeat cartoon superhero boy saving the day",
      audioFx: { pitchShift: 1.36, speed: 1.02, kidBright: true },
    },
    helium: {
      pitch: 2.0,
      rate: 1.28,
      geminiVoice: "Puck",
      stylePrompt: "Hilariously giggly, squeaky cartoon boy talking after a silly party balloon",
      audioFx: { pitchShift: 1.76, speed: 1.12, kidBright: true },
    },
    sleepy: {
      pitch: 1.48,
      rate: 0.76,
      volume: 0.84,
      geminiVoice: "Umbriel",
      stylePrompt: "Cozy, drowsy, yawning sleepy cartoon boy trying to stay awake past bedtime",
      audioFx: { pitchShift: 1.36, speed: 0.84, kidBright: true },
    },
    kitty: {
      pitch: 1.75,
      rate: 1.08,
      geminiVoice: "Leda",
      stylePrompt:
        "Cute, playful, purring cartoon kitten asking for treats and chin scratches",
      audioFx: { pitchShift: 1.3, speed: 1.02, kidBright: true },
    },
    wizard: {
      pitch: 1.42,
      rate: 0.92,
      geminiVoice: "Puck",
      stylePrompt: "Playful, magical cartoon apprentice wizard boy casting awesome spells",
      audioFx: {
        pitchShift: 1.3,
        speed: 0.95,
        echoDelaySec: 0.15,
        echoFeedback: 0.24,
        echoWet: 0.24,
        kidBright: true,
      },
    },
    gamer: {
      pitch: 1.64,
      rate: 1.14,
      geminiVoice: "Sadachbia",
      stylePrompt: "Super hyped, friendly cartoon gamer boy celebrating an epic win",
      audioFx: { pitchShift: 1.44, speed: 1.08, kidBright: true },
    },
    king: {
      pitch: 1.46,
      rate: 0.94,
      geminiVoice: "Achird",
      stylePrompt: "Funny, dramatic cartoon boy wearing a giant crown and ruling the desk",
      audioFx: {
        pitchShift: 1.34,
        speed: 0.96,
        echoDelaySec: 0.18,
        echoFeedback: 0.24,
        echoWet: 0.26,
        kidBright: true,
      },
    },
  },
};

export function normalizeApiKey(apiKey: string): string {
  return String(apiKey || "")
    .trim()
    .replace(/^["']+|["']+$/g, "")
    .trim();
}

export function buildGeminiEndpoint(
  model: string,
  apiKey: string
): { url: string; headers: Record<string, string> } {
  const cleanKey = normalizeApiKey(apiKey);
  return {
    url: `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(cleanKey)}`,
    headers: { "Content-Type": "application/json" },
  };
}

export function buildGeminiStreamEndpoint(
  model: string,
  apiKey: string
): { url: string; headers: Record<string, string> } {
  const cleanKey = normalizeApiKey(apiKey);
  return {
    url: `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse&key=${encodeURIComponent(cleanKey)}`,
    headers: { "Content-Type": "application/json" },
  };
}

function getEnvGeminiApiKey(): string {
  const raw = import.meta.env?.VITE_GEMINI_API_KEY;
  return typeof raw === "string" ? normalizeApiKey(raw) : "";
}

export function loadSettings(): RobotSettings {
  const base = structuredClone(DEFAULT_CONFIG);
  const envApiKey = getEnvGeminiApiKey();
  base.geminiApiKey = envApiKey;
  try {
    if (typeof localStorage === "undefined") return base;
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return base;
    const saved = JSON.parse(raw) as Partial<RobotSettings>;
    const validFaceStyle = FACE_STYLES.includes(saved.faceStyle as FaceStyle)
      ? (saved.faceStyle as FaceStyle)
      : base.faceStyle;
    const savedKey = typeof saved.geminiApiKey === "string" ? normalizeApiKey(saved.geminiApiKey) : "";
    const mergedPresets: RobotSettings["voicePresets"] = {};
    if (saved.voicePresets && typeof saved.voicePresets === "object") {
      for (const [key, val] of Object.entries(saved.voicePresets)) {
        if (val && typeof val === "object") {
          mergedPresets[key] = val;
        }
      }
    }
    for (const [key, val] of Object.entries(base.voicePresets)) {
      mergedPresets[key] = val;
    }
    const validVoicePreset =
      typeof saved.voicePreset === "string" && mergedPresets[saved.voicePreset]
        ? saved.voicePreset
        : base.voicePreset;
    const savedSystemVoice = saved.systemVoice;
    const systemVoice = {
      en: typeof savedSystemVoice?.en === "string" ? savedSystemVoice.en : base.systemVoice.en,
      pt: typeof savedSystemVoice?.pt === "string" ? savedSystemVoice.pt : base.systemVoice.pt,
    };
    const aiVoiceEnabled =
      typeof saved.aiVoiceEnabled === "boolean" ? saved.aiVoiceEnabled : base.aiVoiceEnabled;
    const rawBoost = saved.voicePitchBoost;
    const voicePitchBoost =
      typeof rawBoost === "number" && Number.isFinite(rawBoost)
        ? Math.min(1.4, Math.max(0.7, rawBoost))
        : base.voicePitchBoost;
    const rawBrowserBoost = saved.browserPitchBoost;
    const browserPitchBoost =
      typeof rawBrowserBoost === "number" && Number.isFinite(rawBrowserBoost)
        ? Math.min(1.4, Math.max(0.7, rawBrowserBoost))
        : base.browserPitchBoost;
    const robotName =
      typeof saved.robotName === "string" && saved.robotName.trim()
        ? saved.robotName.trim()
        : base.robotName;
    const ownerName =
      typeof saved.ownerName === "string" && saved.ownerName.trim()
        ? saved.ownerName.trim()
        : base.ownerName;
    const geminiModel =
      typeof saved.geminiModel === "string" &&
      saved.geminiModel.trim() &&
      saved.geminiModel.trim() !== "gemini-2.5-flash"
        ? saved.geminiModel.trim()
        : base.geminiModel;
    return {
      ...base,
      ...saved,
      robotName,
      ownerName,
      faceStyle: validFaceStyle,
      voicePreset: validVoicePreset,
      systemVoice,
      aiVoiceEnabled,
      voicePitchBoost,
      browserPitchBoost,
      geminiModel,
      geminiApiKey: savedKey || envApiKey,
      personality: base.personality,
      voicePresets: mergedPresets,
    };
  } catch {
    return base;
  }
}

export function saveSettings(settings: RobotSettings): void {
  try {
    if (typeof localStorage === "undefined") return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors.
  }
}
