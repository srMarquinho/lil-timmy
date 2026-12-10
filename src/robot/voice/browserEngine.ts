// Browser fallback voice engine using window.speechSynthesis.
// Scores local OS voices to pick a warm, boy-like human voice closest to the
// default Gemini AI voice ("Puck" + kid pitch shift, en-US & pt-BR) over robotic
// novelty voices, and exposes an awaitable speak() so browser and AI voices never
// talk over each other.

import type { BrowserVoiceTuning, Language } from "../../types.ts";

const ROBOTIC_VOICE_KEYWORDS = [
  "albert",
  "bad news",
  "bahh",
  "bells",
  "boing",
  "bubbles",
  "cellos",
  "eddy",
  "flo",
  "fred",
  "good news",
  "grandma",
  "grandpa",
  "jester",
  "junior",
  "kathy",
  "organ",
  "ralph",
  "reed",
  "rocko",
  "sandy",
  "shelley",
  "superstar",
  "trinoids",
  "whisper",
  "wobble",
  "zarvox",
  "espeak",
];

const PREMIUM_VOICE_KEYWORDS = [
  "natural",
  "neural",
  "enhanced",
  "premium",
  "siri",
  "wavenet",
  "online",
];

// Warm/energetic male human OS voices sound closest to the default AI boy voice
// ("Puck" + kid pitchShift) once browser speechSynthesis raises their pitch.
const BOY_LIKE_MALE_OS_VOICE_TOKENS = new Set([
  "aaron",
  "alex",
  "evan",
  "nathan",
  "tom",
  "liam",
  "guy",
  "andrew",
  "brian",
  "christopher",
  "eric",
  "steffan",
  "david",
  "mark",
  "matthew",
  "joey",
  "justin",
  "oliver",
  "jamie",
  "daniel",
  "ryan",
  "felipe",
  "antonio",
  "fabio",
  "julio",
  "nicolau",
  "donato",
  "humberto",
  "valerio",
  "tiago",
  "male",
]);

// Android Speech Services by Google local male voice IDs (en-US, en-GB, pt-BR).
const ANDROID_MALE_VOICE_ID_PREFIXES = [
  "en-us-x-iom",
  "en-us-x-tpd",
  "en-us-x-iol",
  "en-gb-x-gbb",
  "en-gb-x-gbd",
  "en-gb-x-rjs",
  "pt-br-x-ptd",
  "pt-br-x-pte",
];

// Friendly human OS voices used as a strong backup when no local male voice is installed.
const BRIGHT_HUMAN_OS_VOICE_TOKENS = new Set([
  "samantha",
  "nicky",
  "ava",
  "allison",
  "zoe",
  "aria",
  "jenny",
  "serena",
  "kate",
  "martha",
  "stephanie",
  "libby",
  "amy",
  "emma",
  "karen",
  "tessa",
  "moira",
  "luciana",
  "francisca",
  "thalita",
  "brenda",
  "giovanna",
  "joana",
  "fernanda",
  "maria",
  "raquel",
  "vitoria",
  "camila",
]);

const OTHER_HUMAN_OS_VOICE_TOKENS = new Set(["microsoft"]);

function tokenizeVoiceName(name: string): string[] {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

export function scoreBrowserVoice(
  voice: Pick<SpeechSynthesisVoice, "name" | "lang"> & { localService?: boolean },
  lang: Language
): number {
  const name = voice.name.toLowerCase();
  const tokens = tokenizeVoiceName(voice.name);
  const vLang = voice.lang.toLowerCase();
  const target = lang === "pt" ? "pt-br" : "en-us";
  let score = 0;

  if (ROBOTIC_VOICE_KEYWORDS.some((kw) => name.includes(kw))) {
    score -= 120;
  }
  const isBoyLikeMale =
    tokens.some((tok) => BOY_LIKE_MALE_OS_VOICE_TOKENS.has(tok)) ||
    ANDROID_MALE_VOICE_ID_PREFIXES.some((prefix) => name.includes(prefix));
  if (isBoyLikeMale) {
    score += 95;
  } else if (tokens.some((tok) => BRIGHT_HUMAN_OS_VOICE_TOKENS.has(tok))) {
    score += 80;
  } else if (tokens.some((tok) => OTHER_HUMAN_OS_VOICE_TOKENS.has(tok))) {
    score += 45;
  }
  if (PREMIUM_VOICE_KEYWORDS.some((kw) => name.includes(kw))) {
    score += 40;
  }
  if (name.includes("google")) {
    score += 25;
  }
  if (voice.localService === true) {
    score += 25;
  } else if (voice.localService === false) {
    // Remote Chrome Google voices often ignore utter.pitch, keeping an adult pitch!
    score -= 20;
  }
  if (vLang === target) {
    score += 25;
  }

  return score;
}

export interface BrowserSpeakOptions {
  tuning: BrowserVoiceTuning;
  pitchBoost: number;
  preferredVoiceURI?: string;
  onBeforeSpeak?: (voiceLabel: string) => void;
  onStart?: () => void;
  onEnd?: () => void;
}

export class BrowserVoiceEngine {
  private voices: SpeechSynthesisVoice[] = [];
  private pendingSettles = new Set<() => void>();
  private onVoicesChanged?: () => void;

  constructor(onVoicesChanged?: () => void) {
    this.onVoicesChanged = onVoicesChanged;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      this._refreshVoices();
      window.speechSynthesis.addEventListener?.("voiceschanged", () => this._refreshVoices());
    }
  }

  get pendingCount(): number {
    return this.pendingSettles.size;
  }

  isAvailable(): boolean {
    return typeof window !== "undefined" && "speechSynthesis" in window;
  }

  private _refreshVoices(): void {
    this.voices = window.speechSynthesis.getVoices() || [];
    this.onVoicesChanged?.();
  }

  getAvailableVoices(lang: Language): SpeechSynthesisVoice[] {
    if (this.isAvailable() && !this.voices.length) {
      this.voices = window.speechSynthesis.getVoices() || [];
    }
    const prefix = lang === "pt" ? "pt" : "en";
    return this.voices
      .filter((v) => v.lang.toLowerCase().startsWith(prefix))
      .sort((a, b) => {
        const scoreDiff = scoreBrowserVoice(b, lang) - scoreBrowserVoice(a, lang);
        if (scoreDiff !== 0) return scoreDiff;
        return a.name.localeCompare(b.name);
      });
  }

  pickVoice(lang: Language, preferredVoiceURI?: string): SpeechSynthesisVoice | null {
    const available = this.getAvailableVoices(lang);
    const chosenId = preferredVoiceURI?.trim();
    if (chosenId) {
      const chosen = available.find((v) => v.voiceURI === chosenId || v.name === chosenId);
      if (chosen) return chosen;
    }
    return available[0] ?? null;
  }

  stop(): void {
    for (const settle of this.pendingSettles) {
      settle();
    }
    this.pendingSettles.clear();

    if (this.isAvailable()) {
      window.speechSynthesis.cancel();
    }
  }

  /**
   * Speaks a single utterance through the browser's speechSynthesis engine and
   * resolves when playback finishes, errors, or is cancelled via stop().
   */
  speak(text: string, lang: Language, options: BrowserSpeakOptions): Promise<void> {
    if (!this.isAvailable()) return Promise.resolve();

    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang === "pt" ? "pt-BR" : "en-US";

    const voiceObj = this.pickVoice(lang, options.preferredVoiceURI);
    if (voiceObj) utter.voice = voiceObj;

    const boost =
      typeof options.pitchBoost === "number" && Number.isFinite(options.pitchBoost)
        ? options.pitchBoost
        : 1.0;
    utter.pitch = Math.min(2.0, Math.max(0.1, options.tuning.pitch * boost));
    utter.rate = options.tuning.rate;
    utter.volume = options.tuning.volume ?? 1.0;

    const voiceLabel = voiceObj?.name ?? (lang === "pt" ? "pt-BR" : "en-US");
    options.onBeforeSpeak?.(voiceLabel);

    return new Promise<void>((resolve) => {
      let settled = false;
      const settle = () => {
        if (settled) return;
        settled = true;
        this.pendingSettles.delete(settle);
        options.onEnd?.();
        resolve();
      };

      this.pendingSettles.add(settle);
      utter.onstart = () => {
        if (!settled) options.onStart?.();
      };
      utter.onend = settle;
      utter.onerror = settle;

      window.speechSynthesis.speak(utter);
    });
  }
}
