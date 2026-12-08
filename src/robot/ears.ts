// Bilingual microphone ears (en-GB & pt-BR) using Web Speech Recognition.

import type { Language } from "../types.ts";

export type MicErrorKind = "not-allowed" | "no-mic" | "network" | "unknown";
export type MicPermissionState = "granted" | "denied" | "unavailable";

// Short pause before restarting SpeechRecognition after onend so Android Chrome
// doesn't freeze or drop the next listening session.
export const RESTART_DELAY_MS = 250;

// If the user says ONLY "Hey {robotName}", keep a short follow-up window open
// so they can ask their question right after the robot says "Yeah?".
export const WAKE_FOLLOWUP_WINDOW_MS = 10_000;

export interface WakeWordMatch {
  matched: boolean;
  command: string;
}

function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function stripDiacriticsWithMap(text: string): { normalized: string; indexMap: number[] } {
  let normalized = "";
  const indexMap: number[] = [];
  for (let i = 0; i < text.length; i += 1) {
    const stripped = text[i].normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    for (let j = 0; j < stripped.length; j += 1) {
      normalized += stripped[j];
      indexMap.push(i);
    }
  }
  indexMap.push(text.length);
  return { normalized, indexMap };
}

// Checks whether a spoken transcript includes "Hey {robotName}" (or PT-BR
// equivalents "Ei {robotName}" / "Oi {robotName}") and returns whatever
// command or question follows it.
export function extractWakeCommand(rawText: string, robotName: string): WakeWordMatch {
  const trimmed = rawText.trim();
  const cleanName = robotName.trim() || "Lil Timmy";
  if (!trimmed) return { matched: false, command: "" };

  const { normalized, indexMap } = stripDiacriticsWithMap(trimmed);
  const nameTokens = cleanName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .split(/\s+/)
    .filter(Boolean)
    .map(escapeRegex);

  if (nameTokens.length === 0) return { matched: false, command: "" };

  const namePattern = nameTokens.join("[\\s'.-]+");
  const wakeRe = new RegExp(
    `(?:^|[^\\p{L}\\p{N}])(?:hey|hay|ei|oi)\\s*[,.!?;:—–-]*\\s*${namePattern}(?=$|[^\\p{L}\\p{N}])`,
    "iu"
  );

  const match = wakeRe.exec(normalized);
  if (!match) return { matched: false, command: "" };

  const origEnd = indexMap[match.index + match[0].length] ?? trimmed.length;
  const afterWake = trimmed
    .slice(origEnd)
    .replace(/^[\s,.!?;:—–-]+/, "")
    .trim();

  return { matched: true, command: afterWake };
}

interface SpeechRecognitionResultItem {
  isFinal: boolean;
  0?: { transcript?: string };
}

interface SpeechRecognitionResultEvent {
  resultIndex?: number;
  results: ArrayLike<SpeechRecognitionResultItem>;
}

interface SpeechRecognitionErrorEvent {
  error?: string;
}

interface BrowserSpeechRecognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onresult: ((ev: SpeechRecognitionResultEvent) => void) | null;
  onerror: ((ev?: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => BrowserSpeechRecognition;

// Turns a browser SpeechRecognition error code into a friendly category,
// or null for normal timeouts that we should quietly restart from.
export function classifyMicError(code: string | undefined): MicErrorKind | null {
  if (!code || code === "no-speech" || code === "aborted") return null;
  if (code === "not-allowed" || code === "service-not-allowed") return "not-allowed";
  if (code === "audio-capture") return "no-mic";
  if (code === "network") return "network";
  return "unknown";
}

// Politely asks Chrome for microphone permission on load (if not already granted
// or blocked) and immediately releases the audio stream so SpeechRecognition
// can grab the mic cleanly when the user taps Mic.
export async function requestMicPermission(): Promise<MicPermissionState> {
  if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
    return "unavailable";
  }

  try {
    if (navigator.permissions?.query) {
      const status = await navigator.permissions.query({
        name: "microphone" as PermissionName,
      });
      if (status.state === "granted") return "granted";
      if (status.state === "denied") return "denied";
    }
  } catch {
    // Some browsers don't support querying "microphone" via Permissions API.
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    for (const track of stream.getTracks()) {
      track.stop();
    }
    return "granted";
  } catch {
    return "denied";
  }
}

export class Ears {
  private onText: (text: string) => void;
  private onStateChange?: (listening: boolean) => void;
  private onError?: (kind: MicErrorKind) => void;
  public listening = false;
  private mutedWhileSpeaking = false;
  private lang: Language = "en";
  private rec: BrowserSpeechRecognition | null = null;
  private restartTimer: ReturnType<typeof setTimeout> | null = null;
  public readonly supported: boolean;

  constructor(
    onText: (text: string) => void,
    onStateChange?: (listening: boolean) => void,
    onError?: (kind: MicErrorKind) => void
  ) {
    this.onText = onText;
    this.onStateChange = onStateChange;
    this.onError = onError;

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
      const isAndroid =
        typeof navigator !== "undefined" && /Android/i.test(navigator.userAgent ?? "");

      this.rec = new SR();
      // Android Chrome's continuous mode often stalls or repeats; single-shot
      // plus a tiny restart pause in onend is much more reliable on phones.
      this.rec.continuous = !isAndroid;
      this.rec.interimResults = false;

      this.rec.onresult = (ev) => {
        if (this.mutedWhileSpeaking) return;
        const startIdx = Math.max(0, ev.resultIndex ?? ev.results.length - 1);
        const chunks: string[] = [];
        for (let i = startIdx; i < ev.results.length; i += 1) {
          const item = ev.results[i];
          if (!item || !item.isFinal) continue;
          const transcript = item[0]?.transcript?.trim();
          if (transcript) chunks.push(transcript);
        }
        const combined = chunks.join(" ").trim();
        if (combined) this.onText(combined);
      };

      this.rec.onerror = (ev) => {
        const kind = classifyMicError(ev?.error);
        if (!kind) return; // Ignore benign no-speech / aborted events
        this.clearRestartTimer();
        if (this.listening) {
          this.listening = false;
          this.onStateChange?.(false);
        }
        this.onError?.(kind);
      };

      this.rec.onend = () => {
        if (this.listening && !this.mutedWhileSpeaking) {
          this.scheduleRestart();
        }
      };
    }
  }

  private clearRestartTimer(): void {
    if (this.restartTimer !== null) {
      globalThis.clearTimeout(this.restartTimer);
      this.restartTimer = null;
    }
  }

  private scheduleRestart(): void {
    this.clearRestartTimer();
    this.restartTimer = globalThis.setTimeout(() => {
      this.restartTimer = null;
      if (!this.rec || !this.listening || this.mutedWhileSpeaking) return;
      try {
        this.rec.start();
      } catch {
        // Already starting
      }
    }, RESTART_DELAY_MS);
  }

  setLanguage(lang: Language): void {
    this.lang = lang;
    if (!this.rec) return;
    this.rec.lang = lang === "pt" ? "pt-BR" : "en-GB";
    if (this.listening) {
      this.clearRestartTimer();
      try {
        this.rec.stop();
      } catch {
        // Ignore
      }
    }
  }

  setMutedForSpeech(isSpeaking: boolean): void {
    this.mutedWhileSpeaking = isSpeaking;
    this.clearRestartTimer();
    if (!this.rec || !this.listening) return;
    try {
      if (isSpeaking) this.rec.stop();
      else this.rec.start();
    } catch {
      // If unmuting raced with onend, schedule a clean restart so always-on mic never stalls.
      if (!isSpeaking) this.scheduleRestart();
    }
  }

  start(): boolean {
    if (!this.supported || !this.rec) return false;
    if (this.listening) return true;
    this.clearRestartTimer();
    this.listening = true;
    this.rec.lang = this.lang === "pt" ? "pt-BR" : "en-GB";
    try {
      this.rec.start();
    } catch (err) {
      const name = err instanceof Error ? err.name : "";
      if (name !== "InvalidStateError") {
        this.listening = false;
        this.onStateChange?.(false);
        this.onError?.("unknown");
        return false;
      }
    }
    this.onStateChange?.(true);
    return true;
  }

  stop(): void {
    this.clearRestartTimer();
    if (!this.listening) return;
    this.listening = false;
    try {
      this.rec?.stop();
    } catch {
      // Ignore
    }
    this.onStateChange?.(false);
  }

  toggle(): boolean {
    if (!this.supported || !this.rec) return false;
    if (this.listening) {
      this.stop();
      return false;
    }
    return this.start();
  }
}
