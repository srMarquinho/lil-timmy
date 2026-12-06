// Bilingual microphone ears (en-US & pt-BR) using Web Speech Recognition.

import type { Language } from "../types.ts";

interface BrowserSpeechRecognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((ev: { results: ArrayLike<{ isFinal: boolean; 0?: { transcript?: string } }> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => BrowserSpeechRecognition;

export class Ears {
  private onText: (text: string) => void;
  private onStateChange?: (listening: boolean) => void;
  public listening = false;
  private mutedWhileSpeaking = false;
  private lang: Language = "en";
  private rec: BrowserSpeechRecognition | null = null;
  public readonly supported: boolean;

  constructor(onText: (text: string) => void, onStateChange?: (listening: boolean) => void) {
    this.onText = onText;
    this.onStateChange = onStateChange;

    const win =
      typeof window !== "undefined"
        ? (window as unknown as {
            SpeechRecognition?: SpeechRecognitionCtor;
            webkitSpeechRecognition?: SpeechRecognitionCtor;
          })
        : null;
    const SR = win?.SpeechRecognition ?? win?.webkitSpeechRecognition ?? null;
    this.supported = Boolean(SR);

    if (SR) {
      this.rec = new SR();
      this.rec.continuous = true;
      this.rec.interimResults = false;
      this.rec.onresult = (ev) => {
        if (this.mutedWhileSpeaking) return;
        const last = ev.results[ev.results.length - 1];
        if (!last || !last.isFinal) return;
        const transcript = last[0]?.transcript?.trim();
        if (transcript) this.onText(transcript);
      };
      this.rec.onerror = () => {
        // Ignore no-speech timeouts; browser restarts via onend.
      };
      this.rec.onend = () => {
        if (this.listening && !this.mutedWhileSpeaking) {
          try {
            this.rec?.start();
          } catch {
            // Already starting
          }
        }
      };
    }
  }

  setLanguage(lang: Language): void {
    this.lang = lang;
    if (!this.rec) return;
    this.rec.lang = lang === "pt" ? "pt-BR" : "en-US";
    if (this.listening) {
      try {
        this.rec.stop();
      } catch {
        // Ignore
      }
    }
  }

  setMutedForSpeech(isSpeaking: boolean): void {
    this.mutedWhileSpeaking = isSpeaking;
    if (!this.rec || !this.listening) return;
    try {
      if (isSpeaking) this.rec.stop();
      else this.rec.start();
    } catch {
      // Ignore state race
    }
  }

  toggle(): boolean {
    if (!this.supported || !this.rec) return false;
    if (this.listening) {
      this.listening = false;
      try {
        this.rec.stop();
      } catch {
        // Ignore
      }
      this.onStateChange?.(false);
      return false;
    }
    this.listening = true;
    this.rec.lang = this.lang === "pt" ? "pt-BR" : "en-US";
    try {
      this.rec.start();
    } catch {
      // Ignore
    }
    this.onStateChange?.(true);
    return true;
  }
}
