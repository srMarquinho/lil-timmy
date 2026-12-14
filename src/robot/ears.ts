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

// Common speech-to-text spellings for short words in robot names (e.g. "Lil" -> "little").
const WAKE_TOKEN_ALIASES: Record<string, readonly string[]> = {
  lil: ["lil", "little", "lill", "lio"],
  little: ["little", "lil", "lill"],
  robo: ["robo", "robot"],
  robot: ["robot", "robo"],
};

// Short prefixes that can be dropped when calling a multi-word robot name
// (so "Hey Timmy" also wakes "Lil Timmy").
const OPTIONAL_NAME_PREFIXES = new Set([
  "lil",
  "little",
  "mr",
  "ms",
  "dr",
  "dj",
  "mc",
  "sir",
  "mini",
  "tiny",
  "baby",
  "robot",
  "robo",
]);

const WAKE_GREETING_PATTERN = "(?:hey|hay|hi|hello|ok|okay|ei|oi|ola|e\\s+ai)";

function buildTokenPattern(token: string): string {
  const lower = token.toLowerCase();
  const aliases = WAKE_TOKEN_ALIASES[lower];
  if (aliases) {
    return `(?:${aliases.map((a) => `${escapeRegex(a)}'?`).join("|")})`;
  }
  return escapeRegex(token);
}

function collapseDoubles(word: string): string {
  return word.toLowerCase().replace(/(.)\1+/g, "$1");
}

function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  const curr = new Array<number>(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i += 1) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j += 1) prev[j] = curr[j];
  }
  return prev[b.length];
}

function isCloseNameMatch(heard: string, target: string): boolean {
  const cleanHeard = collapseDoubles(heard.replace(/[^\p{L}\p{N}]/gu, ""));
  const cleanTarget = collapseDoubles(target.replace(/[^\p{L}\p{N}]/gu, ""));
  if (!cleanHeard || !cleanTarget) return false;
  if (cleanHeard === cleanTarget) return true;
  if (cleanTarget.length < 4) return false;
  return levenshtein(cleanHeard, cleanTarget) <= 1;
}

// Checks whether a spoken transcript includes "Hey {robotName}" (or EN/PT-BR
// equivalents like "Hi / OK / Ei / Oi / Olá / E aí {robotName}"), forgiving
// common speech-to-text quirks like "little Timmy" or "Lil Timi".
export function extractWakeCommand(rawText: string, robotName: string): WakeWordMatch {
  const trimmed = rawText.trim();
  const cleanName = robotName.trim() || "Lil Timmy";
  if (!trimmed) return { matched: false, command: "" };

  const { normalized, indexMap } = stripDiacriticsWithMap(trimmed);
  const nameTokens = cleanName
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .split(/\s+/)
    .filter(Boolean);

  if (nameTokens.length === 0) return { matched: false, command: "" };

  const hasOptionalPrefix =
    nameTokens.length >= 2 && OPTIONAL_NAME_PREFIXES.has(nameTokens[0].toLowerCase());
  const tokenPatterns = nameTokens.map(buildTokenPattern);
  const namePattern = hasOptionalPrefix
    ? `(?:${tokenPatterns[0]}[\\s'.-]*)?${tokenPatterns.slice(1).join("[\\s'.-]*")}`
    : tokenPatterns.join("[\\s'.-]*");

  const wakeRe = new RegExp(
    `(?:^|[^\\p{L}\\p{N}])${WAKE_GREETING_PATTERN}\\s*[,.!?;:—–-]*\\s*${namePattern}(?=$|[^\\p{L}\\p{N}])`,
    "iu"
  );

  const match = wakeRe.exec(normalized);
  if (match) {
    const origEnd = indexMap[match.index + match[0].length] ?? trimmed.length;
    const afterWake = trimmed
      .slice(origEnd)
      .replace(/^[\s,.!?;:—–-]+/, "")
      .trim();
    return { matched: true, command: afterWake };
  }

  // Fallback: if a wake greeting was spoken, allow a 1-letter phonetic slip on the robot's name
  // (e.g. "Hey Lil Timi" for "Lil Timmy") without matching unrelated names like "Hey Buddy".
  const greetingRe = new RegExp(
    `(?:^|[^\\p{L}\\p{N}])${WAKE_GREETING_PATTERN}(?=$|[^\\p{L}\\p{N}])`,
    "giu"
  );
  const targetVariants = [nameTokens.join("")];
  if (hasOptionalPrefix) {
    targetVariants.push(nameTokens.slice(1).join(""));
  }

  for (const greet of normalized.matchAll(greetingRe)) {
    const afterGreetIdx = (greet.index ?? 0) + greet[0].length;
    const rest = normalized.slice(afterGreetIdx);
    const words = [...rest.matchAll(/[\p{L}\p{N}']+/gu)];
    const candidateCounts = hasOptionalPrefix
      ? [nameTokens.length, nameTokens.length - 1]
      : [nameTokens.length];

    for (const count of candidateCounts) {
      if (count <= 0 || words.length < count) continue;
      const lastWord = words[count - 1];
      const sliceEnd = afterGreetIdx + (lastWord.index ?? 0) + lastWord[0].length;
      const candidateText = words
        .slice(0, count)
        .map((w) => w[0])
        .join("");
      if (targetVariants.some((target) => isCloseNameMatch(candidateText, target))) {
        const origEnd = indexMap[sliceEnd] ?? trimmed.length;
        const afterWake = trimmed
          .slice(origEnd)
          .replace(/^[\s,.!?;:—–-]+/, "")
          .trim();
        return { matched: true, command: afterWake };
      }
    }
  }

  return { matched: false, command: "" };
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
