// Browser fallback voice engine using window.speechSynthesis.
// Scores local OS voices to pick warm human voices over robotic novelty ones,
// and exposes an awaitable speak() so browser and AI voices never talk over each other.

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

const BRIGHT_HUMAN_OS_VOICE_KEYWORDS = [
  "serena",
  "kate",
  "martha",
  "stephanie",
  "libby",
  "amy",
  "emma",
  "samantha",
  "ava",
  "allison",
  "nicky",
  "karen",
  "tessa",
  "moira",
  "luciana",
  "joana",
  "fernanda",
  "maria",
  "raquel",
  "vitoria",
  "camila",
];

const OTHER_HUMAN_OS_VOICE_KEYWORDS = [
  "alex",
  "daniel",
  "felipe",
  "microsoft",
];

export function scoreBrowserVoice(
  voice: Pick<SpeechSynthesisVoice, "name" | "lang"> & { localService?: boolean },
  lang: Language
): number {
  const name = voice.name.toLowerCase();
  const vLang = voice.lang.toLowerCase();
  const target = lang === "pt" ? "pt-br" : "en-gb";
  let score = 0;

  if (ROBOTIC_VOICE_KEYWORDS.some((kw) => name.includes(kw))) {
    score -= 120;
  }
  if (BRIGHT_HUMAN_OS_VOICE_KEYWORDS.some((kw) => name.includes(kw))) {
    score += 80;
  } else if (OTHER_HUMAN_OS_VOICE_KEYWORDS.some((kw) => name.includes(kw))) {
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
    score += 20;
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
    utter.lang = lang === "pt" ? "pt-BR" : "en-GB";

    const voiceObj = this.pickVoice(lang, options.preferredVoiceURI);
    if (voiceObj) utter.voice = voiceObj;

    const boost =
      typeof options.pitchBoost === "number" && Number.isFinite(options.pitchBoost)
        ? options.pitchBoost
        : 1.0;
    utter.pitch = Math.min(2.0, Math.max(0.1, options.tuning.pitch * boost));
    utter.rate = options.tuning.rate;
    utter.volume = options.tuning.volume ?? 1.0;

    const voiceLabel = voiceObj?.name ?? (lang === "pt" ? "pt-BR" : "en-GB");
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
