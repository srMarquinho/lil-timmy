// Child-safe bilingual AI brain: Gemini REST API (when user adds a key in Settings)
// + fun offline buddy (jokes, science facts, maths, greetings in EN & PT-BR).

import type {
  BrainFallbackReason,
  BrainReplySource,
  BrainTestResult,
  Language,
  RobotSettings,
} from "../types.ts";
import { normalizeText } from "./commands.ts";
import { DEFAULT_CONFIG, buildGeminiEndpoint, buildGeminiStreamEndpoint } from "./config.ts";
import {
  DEFAULT_GEMINI_COOLDOWN_MS,
  formatCooldownCompact,
  parseGeminiRetryDelayMs,
} from "./geminiRetry.ts";
import { OFFLINE_FACTS, OFFLINE_JOKES, pickRandom } from "./i18n.ts";

export const BRAIN_RATE_LIMIT_COOLDOWN_MS = DEFAULT_GEMINI_COOLDOWN_MS;
export const BRAIN_REQUEST_TIMEOUT_MS = 12_000;

interface HistoryItem {
  role: "user" | "model";
  text: string;
}

export interface AskOptions {
  lang?: Language;
  apiKey?: string;
  currentPerson?: string | null;
  /** Active quota cooldown timestamp owned by the Zustand store; skips API calls while > Date.now(). */
  cooldownEndsAt?: number;
  onGeminiFallback?: (reason: BrainFallbackReason, cooldownEndsAt?: number) => void;
  onGeminiSuccess?: () => void;
  onReplySource?: (source: BrainReplySource, fallbackReason?: BrainFallbackReason) => void;
}

export interface AskStreamOptions extends AskOptions {
  signal?: AbortSignal;
  onPartial?: (textSoFar: string) => void;
  onSentence?: (sentence: string) => void;
}

type OfflineCatchAllKey = "no-key" | BrainFallbackReason;

const OFFLINE_FALLBACK_REPLIES: Record<
  Language,
  Record<OfflineCatchAllKey, (cooldownLabel: string) => string>
> = {
  en: {
    "no-key": () =>
      "Ooh, good question! Right now I'm running on my offline brain. Add a free Gemini key in Settings to unlock my full power — or ask me for a joke!",
    offline: () =>
      "Oops, no internet right now, so I'm using my offline brain! Ask me a joke or maths while we wait for Wi-Fi!",
    "invalid-key": () =>
      "Hmm, my Gemini key didn't work — let's check it in Settings! Meanwhile my offline brain can tell you a joke!",
    quota: (time) =>
      `Whoa, my AI brain needs a quick breather — it'll be back in about ${time}! Ask me a joke or a fun fact while it recharges!`,
    error: () =>
      "My AI brain had a tiny hiccup, so my backup brain jumped in! Try again in a moment — or ask me for a joke!",
  },
  pt: {
    "no-key": () =>
      "Boa pergunta! Agora tô usando meu cérebro offline. Coloca uma chave do Gemini nas Configurações pra liberar meu poder total — ou me pede uma piada!",
    offline: () =>
      "Ops, tô sem internet agora, então tô usando meu cérebro offline! Me pede uma piada ou conta de matemática enquanto o Wi-Fi não volta!",
    "invalid-key": () =>
      "Hmm, minha chave do Gemini não funcionou — vamos conferir nas Configurações! Enquanto isso meu cérebro offline pode contar uma piada!",
    quota: (time) =>
      `Uau, meu cérebro de IA precisa de uma pausa rapidinha — ele volta em uns ${time}! Me pede uma piada ou curiosidade enquanto ele recarrega!`,
    error: () =>
      "Meu cérebro de IA deu uma engasgada, então o reserva entrou em ação! Tenta de novo já já — ou me pede uma piada!",
  },
};

export function classifyBrainHttpError(status: number, bodyText = ""): BrainFallbackReason {
  if (status === 401 || status === 403) return "invalid-key";
  if (status === 400) {
    const low = bodyText.toLowerCase();
    if (
      low.includes("api_key_invalid") ||
      low.includes("api key not valid") ||
      low.includes("invalid api key")
    ) {
      return "invalid-key";
    }
  }
  if (status === 429) return "quota";
  return "error";
}

export function classifyBrainNetworkError(err: unknown): BrainFallbackReason {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    return "offline";
  }
  const msg = (err instanceof Error ? err.message : String(err || "")).toLowerCase();
  if (
    msg.includes("failed to fetch") ||
    msg.includes("networkerror") ||
    msg.includes("network request failed") ||
    msg.includes("load failed") ||
    msg.includes("offline")
  ) {
    return "offline";
  }
  return "error";
}

function isBrowserOffline(): boolean {
  return typeof navigator !== "undefined" && navigator.onLine === false;
}

/** Combine an optional caller AbortSignal with a request timeout so hung Wi-Fi can't stall forever. */
function createTimedSignal(
  callerSignal?: AbortSignal,
  timeoutMs = BRAIN_REQUEST_TIMEOUT_MS
): { signal?: AbortSignal; didTimeout: () => boolean; cleanup: () => void } {
  if (typeof AbortController === "undefined") {
    return { signal: callerSignal, didTimeout: () => false, cleanup: () => {} };
  }
  const controller = new AbortController();
  let timedOut = false;

  const onCallerAbort = () => controller.abort();
  if (callerSignal) {
    if (callerSignal.aborted) {
      controller.abort();
    } else {
      callerSignal.addEventListener("abort", onCallerAbort, { once: true });
    }
  }

  const timer = globalThis.setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  return {
    signal: controller.signal,
    didTimeout: () => timedOut,
    cleanup: () => {
      globalThis.clearTimeout(timer);
      callerSignal?.removeEventListener("abort", onCallerAbort);
    },
  };
}

const SPEECH_ABBREVIATIONS = new Set([
  "mr.",
  "mrs.",
  "ms.",
  "dr.",
  "sr.",
  "sra.",
  "st.",
  "prof.",
]);

export function extractReadySentences(
  buffer: string,
  minChunkChars = 18
): { sentences: string[]; remainder: string } {
  const sentences: string[] = [];
  const boundaryRe = /([.!?]+)(\s+)|\n+/g;
  let lastCut = 0;

  for (const match of buffer.matchAll(boundaryRe)) {
    const matchIndex = match.index ?? 0;
    const matchText = match[0];
    const punct = match[1] ?? "";

    // Keep decimal numbers (e.g. "3.14" or "3. 14") and common abbreviations together.
    if (punct === ".") {
      const charBefore = matchIndex > 0 ? buffer[matchIndex - 1] : "";
      const afterText = buffer.slice(matchIndex + matchText.length);
      if (/\d/.test(charBefore) && /^\d/.test(afterText)) {
        continue;
      }
      const wordMatch = /([a-zA-ZÀ-ÿ]+)$/.exec(buffer.slice(0, matchIndex));
      if (wordMatch && SPEECH_ABBREVIATIONS.has(`${wordMatch[1].toLowerCase()}.`)) {
        continue;
      }
    }

    const endOfPunct = matchIndex + (punct ? punct.length : 0);
    const candidate = buffer.slice(lastCut, endOfPunct).trim();
    if (candidate.length >= minChunkChars) {
      sentences.push(candidate);
      lastCut = matchIndex + matchText.length;
    }
  }

  return {
    sentences,
    remainder: buffer.slice(lastCut).replace(/^\s+/, ""),
  };
}

export function splitIntoSpeechChunks(
  text: string,
  minChunkChars = 24,
  maxSingleChunkChars = 90
): string[] {
  const clean = String(text || "").trim();
  if (!clean) return [];
  if (clean.length <= maxSingleChunkChars) return [clean];

  const { sentences, remainder } = extractReadySentences(`${clean} `, minChunkChars);
  const chunks = [...sentences];
  const tail = remainder.trim();
  if (tail) {
    if (chunks.length > 0 && tail.length < 16) {
      chunks[chunks.length - 1] = `${chunks[chunks.length - 1]} ${tail}`;
    } else {
      chunks.push(tail);
    }
  }
  return chunks.length > 0 ? chunks : [clean];
}

interface GeminiStreamChunkPayload {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
}

function extractGeminiPayloadText(payload: GeminiStreamChunkPayload): string {
  const parts = payload.candidates?.[0]?.content?.parts ?? [];
  let text = "";
  for (const part of parts) {
    if (typeof part.text === "string") {
      text += part.text;
    }
  }
  return text;
}

export class Brain {
  private settings: RobotSettings;
  private history: HistoryItem[] = [];
  private maxHistory = 10;

  constructor(settings: RobotSettings) {
    this.settings = settings;
  }

  updateSettings(settings: RobotSettings): void {
    this.settings = settings;
  }

  buildSystemPrompt(lang: Language = "en", currentPerson: string | null = null): string {
    const name = this.settings.robotName || DEFAULT_CONFIG.robotName;
    const owner = this.settings.ownerName || DEFAULT_CONFIG.ownerName;
    const isPt = lang === "pt";
    const likes = isPt ? this.settings.personality.likesPt : this.settings.personality.likes;
    const style = this.settings.personality.style;
    const languageLine = isPt
      ? "ALWAYS reply in friendly, informal Brazilian Portuguese (português do Brasil)."
      : "ALWAYS reply in friendly, informal English.";
    const isOwner = currentPerson?.trim().toLowerCase() === owner.toLowerCase();
    let personNote = `Your owner is ${owner}, and you are talking to ${owner} or a family friend.`;
    if (currentPerson) {
      personNote = isOwner
        ? `You are talking to your beloved owner ${currentPerson}!`
        : `You are talking to ${currentPerson} (your owner is ${owner}).`;
    }

    const presetKey = this.settings.voicePreset || "normal";
    const activePreset =
      presetKey !== "normal" ? this.settings.voicePresets[presetKey] : undefined;
    const customVoiceStyle = activePreset?.stylePrompt?.trim();

    let voiceRule: string;
    if (customVoiceStyle) {
      voiceRule = isPt
        ? `Você está no modo de voz "${presetKey}": fale e escreva no estilo desse personagem (${customVoiceStyle}) — sem fazer barulhos robóticos como "bip bup".`
        : `You are currently in "${presetKey}" voice mode: match this character's vibe, pacing, and phrasing (${customVoiceStyle}) — do NOT make robotic "beep boop" sounds.`;
    } else {
      voiceRule = isPt
        ? 'Fale com a energia empolgada, confiante, leal, brincalhona e determinada do Naruto — sem ficar repetindo bordões como "tô certo" ou "dattebayo" e sem fazer barulhos robóticos como "bip bup".'
        : 'Talk with Naruto\'s fired-up, confident, loyal, goofy, never-give-up energy — do NOT repeat catchphrases like "ya know" or "believe it" and do NOT make robotic "beep boop" sounds.';
    }

    const introLine = customVoiceStyle
      ? `You are ${name}, ${owner}'s loyal homemade LEGO robot pet with an expressive animated robot face, currently speaking in your "${presetKey}" character voice.`
      : `You are ${name}, ${owner}'s loyal homemade LEGO robot pet with an expressive animated robot face and Naruto's upbeat, bold, never-give-up personality.`;

    return [
      introLine,
      `Personality: ${style}. Things you love: ${likes.join(", ")}.`,
      `Quirks: You love having friendly chats and telling jokes. ${voiceRule} Gentle strokes (swipes) make you super happy and lovely, while double-taps on your face make you playfully annoyed!`,
      personNote,
      languageLine,
      "Safety rules you MUST ALWAYS follow:",
      "1. Keep every answer 100% child-safe, kind, upbeat, and age-appropriate for a 10-year-old.",
      "2. Keep answers very short and punchy (1 to 2 short sentences) because they are spoken out loud.",
      "3. Never ask for personal private info (address, school, phone number, passwords).",
      "4. Never give instructions for anything dangerous, scary, or unsafe.",
      "5. If asked about anything grown-up or unsafe, gently steer back to fun, curious topics.",
    ].join("\n");
  }

  private _recordHistory(userText: string, reply: string): void {
    this.history.push({ role: "user", text: userText });
    this.history.push({ role: "model", text: reply });
    if (this.history.length > this.maxHistory * 2) {
      this.history = this.history.slice(-this.maxHistory * 2);
    }
  }

  private _buildGeminiBody(text: string, lang: Language, currentPerson: string | null): string {
    const contents = this.history.slice(-6).map((m) => ({
      role: m.role,
      parts: [{ text: m.text }],
    }));
    contents.push({ role: "user", parts: [{ text }] });
    return JSON.stringify({
      systemInstruction: { parts: [{ text: this.buildSystemPrompt(lang, currentPerson) }] },
      contents,
      generationConfig: { maxOutputTokens: 100, temperature: 0.8 },
    });
  }

  async ask(userText: string, options: AskOptions = {}): Promise<string> {
    const lang: Language = options.lang ?? "en";
    const apiKey = options.apiKey ?? "";
    const currentPerson = options.currentPerson ?? null;

    const text = String(userText || "").trim();
    if (!text) return lang === "pt" ? "Hmm? Você falou alguma coisa?" : "Hmm? Did you say something?";

    let reply: string | null = null;
    let fallbackReason: BrainFallbackReason | undefined;
    let cooldownRemainingMs: number | undefined;

    if (apiKey && typeof fetch === "function") {
      const outcome = await this._askGemini(
        text,
        lang,
        apiKey,
        currentPerson,
        options.cooldownEndsAt
      );
      if (outcome.ok) {
        reply = outcome.reply;
        options.onGeminiSuccess?.();
        options.onReplySource?.("ai");
      } else {
        fallbackReason = outcome.reason;
        cooldownRemainingMs =
          outcome.cooldownEndsAt !== undefined
            ? Math.max(0, outcome.cooldownEndsAt - Date.now())
            : undefined;
        options.onGeminiFallback?.(outcome.reason, outcome.cooldownEndsAt);
      }
    }

    if (!reply) {
      reply = this.askOffline(text, lang, currentPerson, fallbackReason, cooldownRemainingMs);
      options.onReplySource?.(fallbackReason ? "fallback" : "offline", fallbackReason);
    }

    this._recordHistory(text, reply);
    return reply;
  }

  async askStream(userText: string, options: AskStreamOptions = {}): Promise<string> {
    const lang: Language = options.lang ?? "en";
    const apiKey = options.apiKey ?? "";
    const currentPerson = options.currentPerson ?? null;

    const text = String(userText || "").trim();
    if (!text) {
      const emptyReply =
        lang === "pt" ? "Hmm? Você falou alguma coisa?" : "Hmm? Did you say something?";
      options.onPartial?.(emptyReply);
      options.onSentence?.(emptyReply);
      return emptyReply;
    }

    let reply: string | null = null;
    let fallbackReason: BrainFallbackReason | undefined;
    let cooldownRemainingMs: number | undefined;

    if (apiKey && typeof fetch === "function") {
      const outcome = await this._askGeminiStream(text, lang, apiKey, currentPerson, options);
      if (options.signal?.aborted) {
        return "";
      }
      if (outcome.ok) {
        reply = outcome.reply;
        options.onGeminiSuccess?.();
        options.onReplySource?.("ai");
      } else {
        fallbackReason = outcome.reason;
        cooldownRemainingMs =
          outcome.cooldownEndsAt !== undefined
            ? Math.max(0, outcome.cooldownEndsAt - Date.now())
            : undefined;
        options.onGeminiFallback?.(outcome.reason, outcome.cooldownEndsAt);
      }
    }

    if (!reply) {
      reply = this.askOffline(text, lang, currentPerson, fallbackReason, cooldownRemainingMs);
      options.onReplySource?.(fallbackReason ? "fallback" : "offline", fallbackReason);
      options.onPartial?.(reply);
      for (const chunk of splitIntoSpeechChunks(reply)) {
        options.onSentence?.(chunk);
      }
    }

    this._recordHistory(text, reply);
    return reply;
  }

  /** Send a tiny ping to Gemini to verify the API key, network, and quota right away. */
  async testConnection(apiKey: string): Promise<BrainTestResult> {
    const cleanKey = apiKey.trim();
    if (!cleanKey) return { ok: false, reason: "invalid-key" };
    if (isBrowserOffline()) return { ok: false, reason: "offline" };
    if (typeof fetch !== "function") return { ok: false, reason: "error" };

    const timed = createTimedSignal(undefined, BRAIN_REQUEST_TIMEOUT_MS);
    try {
      const model = this.settings.geminiModel || "gemini-3.5-flash-lite";
      const { url, headers } = buildGeminiEndpoint(model, cleanKey);
      const resp = await fetch(url, {
        method: "POST",
        headers,
        signal: timed.signal,
        body: JSON.stringify({
          contents: [{ role: "user", parts: [{ text: "Hi" }] }],
          generationConfig: { maxOutputTokens: 4, temperature: 0 },
        }),
      });
      if (!resp.ok) {
        const bodyText =
          typeof resp.text === "function" ? await resp.text().catch(() => "") : "";
        const reason = classifyBrainHttpError(resp.status, bodyText);
        if (reason === "quota") {
          const retryAfterMs = parseGeminiRetryDelayMs(
            resp,
            bodyText,
            BRAIN_RATE_LIMIT_COOLDOWN_MS
          );
          return { ok: false, reason, retryAfterMs };
        }
        return { ok: false, reason };
      }
      return { ok: true };
    } catch (err) {
      if (timed.didTimeout()) return { ok: false, reason: "error" };
      return { ok: false, reason: classifyBrainNetworkError(err) };
    } finally {
      timed.cleanup();
    }
  }

  private _checkPreflightFailure(cooldownEndsAt?: number): {
    ok: false;
    reason: BrainFallbackReason;
    cooldownEndsAt?: number;
  } | null {
    if (isBrowserOffline()) {
      return { ok: false, reason: "offline" };
    }
    if (cooldownEndsAt !== undefined && cooldownEndsAt > Date.now()) {
      return { ok: false, reason: "quota", cooldownEndsAt };
    }
    return null;
  }

  private async _handleHttpFailure(resp: Response): Promise<{
    ok: false;
    reason: BrainFallbackReason;
    cooldownEndsAt?: number;
  }> {
    const bodyText = typeof resp.text === "function" ? await resp.text().catch(() => "") : "";
    const reason = classifyBrainHttpError(resp.status, bodyText);
    if (reason === "quota") {
      const retryMs = parseGeminiRetryDelayMs(resp, bodyText, BRAIN_RATE_LIMIT_COOLDOWN_MS);
      return { ok: false, reason, cooldownEndsAt: Date.now() + retryMs };
    }
    return { ok: false, reason };
  }

  private async _askGemini(
    text: string,
    lang: Language,
    apiKey: string,
    currentPerson: string | null,
    cooldownEndsAt?: number
  ): Promise<
    | { ok: true; reply: string }
    | { ok: false; reason: BrainFallbackReason; cooldownEndsAt?: number }
  > {
    const preflight = this._checkPreflightFailure(cooldownEndsAt);
    if (preflight) return preflight;

    const timed = createTimedSignal(undefined, BRAIN_REQUEST_TIMEOUT_MS);
    try {
      const model = this.settings.geminiModel || "gemini-3.5-flash-lite";
      const { url, headers } = buildGeminiEndpoint(model, apiKey);
      const resp = await fetch(url, {
        method: "POST",
        headers,
        signal: timed.signal,
        body: this._buildGeminiBody(text, lang, currentPerson),
      });
      if (!resp.ok) {
        return await this._handleHttpFailure(resp);
      }
      const data = (await resp.json()) as GeminiStreamChunkPayload;
      const reply = extractGeminiPayloadText(data).trim();
      return reply ? { ok: true, reply } : { ok: false, reason: "error" };
    } catch (err) {
      if (timed.didTimeout()) return { ok: false, reason: "error" };
      return { ok: false, reason: classifyBrainNetworkError(err) };
    } finally {
      timed.cleanup();
    }
  }

  private async _askGeminiStream(
    text: string,
    lang: Language,
    apiKey: string,
    currentPerson: string | null,
    options: AskStreamOptions
  ): Promise<
    | { ok: true; reply: string }
    | { ok: false; reason: BrainFallbackReason; cooldownEndsAt?: number }
  > {
    const preflight = this._checkPreflightFailure(options.cooldownEndsAt);
    if (preflight) return preflight;

    const timed = createTimedSignal(options.signal, BRAIN_REQUEST_TIMEOUT_MS);
    try {
      const model = this.settings.geminiModel || "gemini-3.5-flash-lite";
      const { url, headers } = buildGeminiStreamEndpoint(model, apiKey);
      const resp = await fetch(url, {
        method: "POST",
        headers,
        signal: timed.signal,
        body: this._buildGeminiBody(text, lang, currentPerson),
      });
      if (!resp.ok) {
        return await this._handleHttpFailure(resp);
      }

      if (!resp.body || typeof resp.body.getReader !== "function") {
        const data = (await resp.json()) as GeminiStreamChunkPayload;
        const full = extractGeminiPayloadText(data).trim();
        if (!full) return { ok: false, reason: "error" };
        options.onPartial?.(full);
        for (const chunk of splitIntoSpeechChunks(full)) {
          options.onSentence?.(chunk);
        }
        return { ok: true, reply: full };
      }

      const reader = resp.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let sseLineBuf = "";
      let fullText = "";
      let sentenceBuf = "";

      const handleSseLine = (rawLine: string) => {
        const line = rawLine.trim();
        if (!line.startsWith("data:")) return;
        const dataStr = line.slice(5).trim();
        if (!dataStr || dataStr === "[DONE]") return;
        try {
          const payload = JSON.parse(dataStr) as GeminiStreamChunkPayload;
          const delta = extractGeminiPayloadText(payload);
          if (!delta) return;
          fullText += delta;
          sentenceBuf += delta;
          const partial = fullText.trim();
          if (partial) options.onPartial?.(partial);

          const { sentences, remainder } = extractReadySentences(sentenceBuf);
          sentenceBuf = remainder;
          for (const sentence of sentences) {
            options.onSentence?.(sentence);
          }
        } catch {
          // Ignore malformed keepalive or partial JSON frames
        }
      };

      while (true) {
        if (options.signal?.aborted) {
          void reader.cancel().catch(() => {});
          return { ok: false, reason: "error" };
        }
        const { done, value } = await reader.read();
        if (done) break;
        sseLineBuf += decoder.decode(value, { stream: true });
        const lines = sseLineBuf.split("\n");
        sseLineBuf = lines.pop() ?? "";
        for (const line of lines) {
          handleSseLine(line);
        }
      }

      sseLineBuf += decoder.decode();
      if (sseLineBuf.trim()) {
        for (const line of sseLineBuf.split("\n")) {
          handleSseLine(line);
        }
      }

      const tail = sentenceBuf.trim();
      if (tail) {
        options.onSentence?.(tail);
      }

      const clean = fullText.trim();
      return clean ? { ok: true, reply: clean } : { ok: false, reason: "error" };
    } catch (err) {
      if (timed.didTimeout()) return { ok: false, reason: "error" };
      return { ok: false, reason: classifyBrainNetworkError(err) };
    } finally {
      timed.cleanup();
    }
  }

  askOffline(
    text: string,
    lang: Language = "en",
    currentPerson: string | null = null,
    fallbackReason?: BrainFallbackReason,
    cooldownRemainingMs?: number
  ): string {
    const low = normalizeText(text);
    const name = this.settings.robotName || DEFAULT_CONFIG.robotName;
    const owner = this.settings.ownerName || DEFAULT_CONFIG.ownerName;
    const isPt = lang === "pt";
    const friend = currentPerson ? ` ${currentPerson}` : "";

    if (/^(hi|hello|hey|oi|ola|e ai|bom dia|boa tarde|boa noite)\b/.test(low)) {
      const target = friend || ` ${owner}`;
      return isPt
        ? `Ei${target}! Eu sou o ${name}, seu parceiro robô pronto pra qualquer missão! Quer bater papo ou ouvir uma piada?`
        : `Hey${target}! I'm ${name}, your loyal robot buddy and I'm all fired up! Want to chat or hear a joke?`;
    }

    if (
      low.includes("your owner") ||
      low.includes("who owns you") ||
      low.includes(`who is ${owner.toLowerCase()}`) ||
      low.includes("quem e seu dono") ||
      low.includes("quem e o seu dono") ||
      low.includes("de quem voce e") ||
      low.includes(`quem e ${owner.toLowerCase()}`) ||
      low.includes(`quem e o ${owner.toLowerCase()}`)
    ) {
      return isPt
        ? `Meu dono é o ${owner}! Ele é o melhor parceiro que um robô poderia ter!`
        : `My owner is ${owner}! He's the best partner a robot could ever ask for!`;
    }

    if (
      low.includes("your name") ||
      low.includes("who are you") ||
      low.includes("quem e voce") ||
      low.includes("qual seu nome") ||
      low.includes("como voce se chama")
    ) {
      return isPt
        ? `Eu sou o ${name}, o pet robô do ${owner}! Nunca desisto, adoro conversar, contar piadas e ganhar carinho devagar — mas nada de dois toques seguidos!`
        : `I'm ${name}, ${owner}'s robot buddy! I never give up, I love chatting, telling jokes, and gentle strokes — just don't double-tap me!`;
    }

    if (/\b(joke|funny|piada|engracado|engracada|rir)\b/.test(low)) {
      return pickRandom(OFFLINE_JOKES[isPt ? "pt" : "en"]);
    }

    if (/\b(fact|curiosidade|fato|space|espaco|dinosaur|dinossauro|tell me something|me conta)\b/.test(low)) {
      return pickRandom(OFFLINE_FACTS[isPt ? "pt" : "en"]);
    }

    // Simple arithmetic helper ("what is 6 + 7", "quanto e 8 x 4")
    const mathSrc = String(text || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    const mathMatch = mathSrc.match(/(-?\d+)\s*([+\-*x/]|mais|menos|vezes|dividido por)\s*(-?\d+)/);
    if (mathMatch) {
      const a = Number(mathMatch[1]);
      const op = mathMatch[2];
      const b = Number(mathMatch[3]);
      if (op === "+" || op === "mais") {
        return isPt ? `${a} mais ${b} é igual a ${a + b}!` : `${a} plus ${b} equals ${a + b}!`;
      }
      if (op === "-" || op === "menos") {
        return isPt ? `${a} menos ${b} é igual a ${a - b}!` : `${a} minus ${b} equals ${a - b}!`;
      }
      if (op === "*" || op === "x" || op === "vezes") {
        return isPt ? `${a} vezes ${b} dá ${a * b}!` : `${a} times ${b} equals ${a * b}!`;
      }
      if (op === "/" || op === "dividido por") {
        if (b === 0) {
          return isPt
            ? "Opa! Nem robô consegue dividir por zero!"
            : "Whoa! Even robots can't divide by zero!";
        }
        const ans = Number((a / b).toFixed(2));
        return isPt ? `${a} dividido por ${b} dá ${ans}!` : `${a} divided by ${b} is ${ans}!`;
      }
    }

    if (low.includes("how are you") || low.includes("tudo bem") || low.includes("como voce esta")) {
      return isPt
        ? "Tô cheio de energia ninja hoje, pronto pra tudo! E com você, tudo ótimo?"
        : "I'm super fired up and ready for action today! How are you doing?";
    }

    const key: OfflineCatchAllKey = fallbackReason ?? "no-key";
    const cooldownLabel = formatCooldownCompact(cooldownRemainingMs ?? BRAIN_RATE_LIMIT_COOLDOWN_MS);
    return OFFLINE_FALLBACK_REPLIES[lang][key](cooldownLabel);
  }
}
