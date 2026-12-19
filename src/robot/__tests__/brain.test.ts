import { afterEach, describe, expect, it, vi } from "vitest";
import { Brain, extractReadySentences, splitIntoSpeechChunks } from "../brain.ts";
import { DEFAULT_CONFIG, buildGeminiStreamEndpoint } from "../config.ts";
import { TOUCH_REACTIONS } from "../i18n.ts";
import { isQuotaExhaustedStatus } from "../voice.ts";

describe("Kid-safe bilingual Brain", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("keeps child-safety rules in system prompt for both languages", () => {
    const brain = new Brain(DEFAULT_CONFIG);
    const promptEn = brain.buildSystemPrompt("en", "Sam");
    const promptPt = brain.buildSystemPrompt("pt", "Sam");
    expect(promptEn).toContain("Lil Timmy");
    expect(promptEn).toContain("Luca");
    expect(promptEn).toContain("robot pet");
    expect(promptEn).toContain("Naruto");
    expect(promptEn).toContain("do NOT repeat catchphrases");
    expect(promptEn).toContain("child-safe");
    expect(promptEn).toContain("friendly, informal English.");
    expect(promptEn).not.toMatch(/british/i);
    expect(promptEn).toContain("Sam");
    expect(promptPt).toContain("Brazilian Portuguese");
    expect(promptPt).toContain("Naruto");
  });

  it("adapts the speaking style in buildSystemPrompt to match non-normal voice presets like Richard in EN and PT-BR", () => {
    const richardSettings = structuredClone(DEFAULT_CONFIG);
    richardSettings.voicePreset = "richard";
    const brain = new Brain(richardSettings);

    const promptEn = brain.buildSystemPrompt("en", "Sam");
    const promptPt = brain.buildSystemPrompt("pt", "Sam");

    expect(promptEn).toContain("Richard Watterson");
    expect(promptEn).not.toContain("Naruto's fired-up");
    expect(promptEn).toContain("child-safe");

    expect(promptPt).toContain("Richard Watterson");
    expect(promptPt).not.toContain("energia empolgada");
    expect(promptPt).toContain("Brazilian Portuguese");
  });

  it("uses generic robot identity wording instead of Pixel/phone/screen references", () => {
    const brain = new Brain(DEFAULT_CONFIG);
    const promptEn = brain.buildSystemPrompt("en", "Sam");
    const promptPt = brain.buildSystemPrompt("pt", "Sam");

    expect(promptEn).toContain("animated robot face");
    expect(promptEn).not.toMatch(/pixel/i);
    expect(promptPt).not.toMatch(/pixel/i);

    for (const lang of ["en", "pt"] as const) {
      for (const reaction of Object.values(TOUCH_REACTIONS[lang])) {
        for (const line of reaction.lines) {
          expect(line).not.toMatch(/\b(pixel|phone|screen|tela|celular)\b/i);
        }
      }
    }
  });

  it("answers offline math, jokes, owner, and greetings in EN and PT-BR", async () => {
    const brain = new Brain(DEFAULT_CONFIG);
    expect(await brain.ask("what is your name", { lang: "en" })).toContain("Lil Timmy");
    expect(await brain.ask("qual seu nome", { lang: "pt" })).toContain("Lil Timmy");
    const hiEn = await brain.ask("hi", { lang: "en" });
    expect(hiEn).toContain("Lil Timmy");
    expect(hiEn.toLowerCase()).not.toContain("ya know");
    expect(hiEn.toLowerCase()).not.toContain("beep boop");
    const hiPt = await brain.ask("oi", { lang: "pt" });
    expect(hiPt).toContain("Lil Timmy");
    expect(hiPt.toLowerCase()).not.toContain("tô certo");
    expect(hiPt.toLowerCase()).not.toContain("bip bup");
    expect(await brain.ask("who is your owner", { lang: "en" })).toContain("Luca");
    expect(await brain.ask("quem e seu dono", { lang: "pt" })).toContain("Luca");
    expect(await brain.ask("what is 6 + 7", { lang: "en" })).toContain("13");
    expect(await brain.ask("quanto é 8 x 4", { lang: "pt" })).toContain("32");
    expect((await brain.ask("conta uma piada", { lang: "pt" })).length).toBeGreaterThan(5);
  });

  it("calls gemini-3.5-flash-lite on generativelanguage.googleapis.com for AI Brain replies", async () => {
    const fetchMock = vi.fn(async () => ({
      ok: true,
      json: async () => ({
        candidates: [{ content: { parts: [{ text: "Ramen is awesome, ya know!" }] } }],
      }),
    }));
    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("window", { location: { protocol: "https:" } });

    const brain = new Brain(DEFAULT_CONFIG);
    const reply = await brain.ask("What is your favorite food?", {
      lang: "en",
      apiKey: "AQ.Ab8RN6TestKey",
    });

    expect(reply).toBe("Ramen is awesome, ya know!");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=AQ.Ab8RN6TestKey"
    );
  });

  it("extracts ready sentences cleanly for EN and PT-BR while preserving decimals and abbreviations", () => {
    expect(extractReadySentences("Pi is 3.14 and Dr. Timmy is here! Let's eat")).toEqual({
      sentences: ["Pi is 3.14 and Dr. Timmy is here!"],
      remainder: "Let's eat",
    });

    expect(extractReadySentences("O Sr. Robô gosta de lámen, tô certo! Vamos brincar")).toEqual({
      sentences: ["O Sr. Robô gosta de lámen, tô certo!"],
      remainder: "Vamos brincar",
    });

    // Short single lines stay as one chunk; longer multi-sentence replies split
    expect(splitIntoSpeechChunks("Short reply, ya know!")).toEqual(["Short reply, ya know!"]);
    expect(
      splitIntoSpeechChunks(
        "Ramen is super delicious and gives me mega ninja energy, ya know! Let's build a cool LEGO tank next!"
      )
    ).toEqual([
      "Ramen is super delicious and gives me mega ninja energy, ya know!",
      "Let's build a cool LEGO tank next!",
    ]);
  });

  it("streams SSE tokens in askStream, fires onSentence before EOF, saves history, and falls back offline", async () => {
    const streamEp = buildGeminiStreamEndpoint("gemini-3.5-flash-lite", '"AQ.Ab8RN6TestKey"');
    expect(streamEp.url).toBe(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:streamGenerateContent?alt=sse&key=AQ.Ab8RN6TestKey"
    );

    const encoder = new TextEncoder();
    let controllerRef: ReadableStreamDefaultController<Uint8Array> | null = null;
    const bodyStream = new ReadableStream<Uint8Array>({
      start(controller) {
        controllerRef = controller;
      },
    });

    const sseLine = (text: string) =>
      `data: ${JSON.stringify({ candidates: [{ content: { parts: [{ text }] } }] })}\n\n`;

    const fetchMock = vi.fn(async () => ({
      ok: true,
      body: bodyStream,
    }));
    vi.stubGlobal("fetch", fetchMock);

    const brain = new Brain(DEFAULT_CONFIG);
    const partials: string[] = [];
    const sentences: string[] = [];

    const replyPromise = brain.askStream("Tell me about ramen", {
      lang: "en",
      apiKey: "AQ.Ab8RN6TestKey",
      onPartial: (p) => partials.push(p),
      onSentence: (s) => sentences.push(s),
    });

    await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(1));

    // Push first sentence across two SSE chunks BEFORE closing the stream
    controllerRef!.enqueue(encoder.encode(sseLine("Ramen is the best ninja fuel")));
    controllerRef!.enqueue(encoder.encode(sseLine(", ya know! Next let's ")));

    await vi.waitFor(() =>
      expect(sentences).toEqual(["Ramen is the best ninja fuel, ya know!"])
    );
    expect(partials.length).toBeGreaterThanOrEqual(2);

    // Push remainder and close stream
    controllerRef!.enqueue(encoder.encode(sseLine("roll out!")));
    controllerRef!.close();

    const fullReply = await replyPromise;
    expect(fullReply).toBe("Ramen is the best ninja fuel, ya know! Next let's roll out!");
    expect(sentences).toEqual([
      "Ramen is the best ninja fuel, ya know!",
      "Next let's roll out!",
    ]);

    // Verify full reply was recorded in conversation history
    fetchMock.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        candidates: [{ content: { parts: [{ text: "Sure thing, ya know!" }] } }],
      }),
    } as never);
    await brain.ask("And what next?", { lang: "en", apiKey: "AQ.Ab8RN6TestKey" });
    const [, secondInit] = fetchMock.mock.calls[1] as unknown as [string, RequestInit];
    const reqBody = JSON.parse(String(secondInit.body));
    expect(reqBody.contents[1]).toEqual({
      role: "model",
      parts: [{ text: "Ramen is the best ninja fuel, ya know! Next let's roll out!" }],
    });

    // Offline fallback without API key still emits onPartial and onSentence
    const offlinePartials: string[] = [];
    const offlineSentences: string[] = [];
    const offlineReply = await brain.askStream("what is 4 + 5", {
      lang: "en",
      onPartial: (p) => offlinePartials.push(p),
      onSentence: (s) => offlineSentences.push(s),
    });
    expect(offlineReply).toContain("9");
    expect(offlinePartials).toEqual([offlineReply]);
    expect(offlineSentences).toEqual([offlineReply]);
  });

  it("classifies HTTP 429, 401/403, 5xx, and offline failures and speaks tailored bilingual fallback lines", async () => {
    expect(isQuotaExhaustedStatus("📱 Browser (Karen) — fallback: Gemini TTS HTTP 429")).toBe(true);
    expect(
      isQuotaExhaustedStatus("📱 Browser (Samantha) — fallback: Gemini quota cooling down (30s)")
    ).toBe(true);
    expect(isQuotaExhaustedStatus("✨ Gemini AI (Umbriel · 78%)")).toBe(false);
    expect(isQuotaExhaustedStatus("📱 Browser (Samantha)")).toBe(false);

    const fetchMock = vi
      .fn()
      // 1. HTTP 401 invalid API key
      .mockResolvedValueOnce({ ok: false, status: 401, text: async () => "" })
      // 2. HTTP 500 temporary server error
      .mockResolvedValueOnce({ ok: false, status: 500, text: async () => "" })
      // 3. HTTP 429 with real RetryInfo delay in JSON body
      .mockResolvedValueOnce({
        ok: false,
        status: 429,
        headers: new Headers(),
        text: async () =>
          JSON.stringify({
            error: { details: [{ retryDelay: "32s" }] },
          }),
      })
      // 4. Network error (Failed to fetch)
      .mockRejectedValueOnce(new TypeError("Failed to fetch"));
    vi.stubGlobal("fetch", fetchMock);

    const brain = new Brain(DEFAULT_CONFIG);
    const seenReasons: string[] = [];

    // 1. Invalid key -> English catch-all mentions checking Settings key (not "add a free key")
    const badKeyReply = await brain.ask("Explain quantum entanglement", {
      lang: "en",
      apiKey: "bad-key",
      onGeminiFallback: (reason) => seenReasons.push(reason),
    });
    expect(seenReasons[0]).toBe("invalid-key");
    expect(badKeyReply.toLowerCase()).toContain("key");

    // 2. Server 500 -> Portuguese catch-all mentions a temporary hiccup
    const errReply = await brain.ask("Explica gravidade quântica", {
      lang: "pt",
      apiKey: "test-key",
      onGeminiFallback: (reason) => seenReasons.push(reason),
    });
    expect(seenReasons[1]).toBe("error");
    expect(errReply.toLowerCase()).toContain("engasgada");

    // 3. Quota 429 -> parses real 32s retryDelay and mentions it in spoken reply
    let capturedCooldownEnd: number | undefined;
    const quotaReply = await brain.askStream("Tell me a story about Mars", {
      lang: "en",
      apiKey: "test-key",
      onGeminiFallback: (reason, cooldownEndsAt) => {
        seenReasons.push(reason);
        capturedCooldownEnd = cooldownEndsAt;
      },
    });
    expect(seenReasons[2]).toBe("quota");
    expect(capturedCooldownEnd).toBeDefined();
    expect(quotaReply).toContain("32s");

    // While cooling down (cooldownEndsAt owned by Zustand and passed in), ask() skips fetch
    const callsBeforeCooldown = fetchMock.mock.calls.length;
    await brain.ask("Another question during cooldown", {
      lang: "en",
      apiKey: "test-key",
      cooldownEndsAt: capturedCooldownEnd,
      onGeminiFallback: (reason) => seenReasons.push(reason),
    });
    expect(fetchMock.mock.calls.length).toBe(callsBeforeCooldown);
    expect(seenReasons[3]).toBe("quota");

    // 4. Without an active cooldown, network error classifies as offline
    const offlineReply = await brain.ask("Why is the sky blue?", {
      lang: "en",
      apiKey: "test-key",
      onGeminiFallback: (reason) => seenReasons.push(reason),
    });
    expect(seenReasons[4]).toBe("offline");
    expect(offlineReply.toLowerCase()).toContain("internet");
  });

  it("includes ownerName (or recognised currentPerson) in all catch-all fallback replies for EN and PT-BR", () => {
    const customSettings = structuredClone(DEFAULT_CONFIG);
    customSettings.ownerName = "Buddy";
    const brain = new Brain(customSettings);

    const reasons = [undefined, "offline", "invalid-key", "quota", "error"] as const;
    for (const lang of ["en", "pt"] as const) {
      for (const reason of reasons) {
        const ownerReply = brain.askOffline("Explain black holes", lang, null, reason, 30_000);
        expect(ownerReply).toContain("Buddy");

        const friendReply = brain.askOffline("Explain black holes", lang, "Sam", reason, 30_000);
        expect(friendReply).toContain("Sam");
        expect(friendReply).not.toContain("Buddy");
      }
    }

    // Blank ownerName and whitespace-only currentPerson safely fall back to DEFAULT_CONFIG.ownerName
    const blankOwnerSettings = structuredClone(DEFAULT_CONFIG);
    blankOwnerSettings.ownerName = "";
    const fallbackBrain = new Brain(blankOwnerSettings);
    expect(fallbackBrain.askOffline("Explain black holes", "en", "   ", "offline")).toContain(
      DEFAULT_CONFIG.ownerName
    );
    expect(fallbackBrain.askOffline("Explica buracos negros", "pt", "   ", "quota", 20_000)).toContain(
      DEFAULT_CONFIG.ownerName
    );
  });

  it("tests Gemini API key connections cleanly via testConnection()", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({ ok: true, status: 200 })
      .mockResolvedValueOnce({ ok: false, status: 403, text: async () => "" })
      .mockResolvedValueOnce({
        ok: false,
        status: 429,
        headers: new Headers({ "Retry-After": "19" }),
        text: async () => "",
      });
    vi.stubGlobal("fetch", fetchMock);

    const brain = new Brain(DEFAULT_CONFIG);

    expect(await brain.testConnection("")).toEqual({ ok: false, reason: "invalid-key" });
    expect(await brain.testConnection("good-key")).toEqual({ ok: true });
    expect(await brain.testConnection("bad-key")).toEqual({ ok: false, reason: "invalid-key" });
    expect(await brain.testConnection("quota-key")).toEqual({
      ok: false,
      reason: "quota",
      retryAfterMs: 19_000,
    });
  });

  it("includes everyday personal assistant context, local date/time, and optional homeCity in system prompt", () => {
    const customSettings = structuredClone(DEFAULT_CONFIG);
    customSettings.homeCity = "London";
    const brain = new Brain(customSettings);
    const fixedNow = new Date(2026, 11, 19, 11, 13, 0);

    const prompt = brain.buildSystemPrompt("en", "Sam", fixedNow);
    expect(prompt).toContain("personal assistant");
    expect(prompt).toContain("11:13");
    expect(prompt).toContain("Home city: London");
    expect(prompt).toContain("child-safe");
  });
});
