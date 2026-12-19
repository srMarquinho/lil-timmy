import { afterEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_CONFIG } from "../config.ts";
import { EXPRESSIONS, VOICE_PRESET_META, VOICE_PRESET_NAMES } from "../i18n.ts";
import {
  GEMINI_TTS_FALLBACK_MODELS,
  GEMINI_TTS_MODEL,
  TTS_RATE_LIMIT_COOLDOWN_MS,
  Voice,
  buildGeminiInteractionsTtsBody,
  decodePcm16ToFloat32,
  isVoiceQuotaExhausted,
  parseSampleRateFromMime,
  resolveAiPresetTuning,
  resolveBrowserPresetTuning,
  scoreBrowserVoice,
  wsolaTimeStretch,
} from "../voice.ts";
import type { VoiceState } from "../../types.ts";
import {
  MockUtterance,
  createMockAudioContextClass,
  makeOkAudioResponse,
  type MockAudioSource,
} from "./voiceTestHelpers.ts";

describe("Bilingual voice preset catalog & Voice selection", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("provides 22 voice presets with valid pitch/rate/volume and EN + PT-BR metadata", () => {
    expect(VOICE_PRESET_NAMES).toHaveLength(22);
    expect(Object.keys(DEFAULT_CONFIG.voicePresets)).toHaveLength(22);

    for (const key of VOICE_PRESET_NAMES) {
      const preset = DEFAULT_CONFIG.voicePresets[key];
      expect(preset).toBeDefined();
      expect(preset.pitch).toBeGreaterThanOrEqual(0.1);
      expect(preset.pitch).toBeLessThanOrEqual(2.0);
      expect(preset.rate).toBeGreaterThanOrEqual(0.5);
      expect(preset.rate).toBeLessThanOrEqual(2.0);
      expect(preset.geminiVoice?.length).toBeGreaterThan(0);
      expect(preset.stylePrompt?.length).toBeGreaterThan(0);
      if (preset.volume !== undefined) {
        expect(preset.volume).toBeGreaterThan(0);
        expect(preset.volume).toBeLessThanOrEqual(1);
      }

      const meta = VOICE_PRESET_META[key];
      expect(meta).toBeDefined();
      expect(meta.emoji.length).toBeGreaterThan(0);
      expect(meta.en.length).toBeGreaterThan(0);
      expect(meta.pt.length).toBeGreaterThan(0);
      expect(meta.sampleEn.length).toBeGreaterThan(0);
      expect(meta.samplePt.length).toBeGreaterThan(0);
      expect(EXPRESSIONS).toContain(meta.mood);
    }
  });

  it("builds Gemini 3.8 Interactions TTS requests with strictly verbatim text and speech_metadata.style so prompt instructions are never read aloud", () => {
    expect(GEMINI_TTS_MODEL).toBe("gemini-3.8-flash-lite-tts");
    expect(GEMINI_TTS_FALLBACK_MODELS).toEqual(["gemini-3.8-flash-tts"]);

    const enBody = buildGeminiInteractionsTtsBody(
      "gemini-3.8-flash-tts",
      "Ahoy matey!",
      "Speak like a jolly pirate",
      "Puck"
    );
    expect(enBody.model).toBe("gemini-3.8-flash-tts");
    expect(enBody.input[0].type).toBe("user_input");
    expect(enBody.input[0].content[0].text).toBe("Ahoy matey!");
    expect(enBody.input[0].content[0].text).not.toContain("AUDIO PROFILE");
    expect(enBody.input[0].content[0].text).not.toContain("DIRECTOR'S NOTES");
    expect(enBody.input[0].content[0].annotations).toEqual([
      { type: "speech_metadata", style: "Speak like a jolly pirate" },
    ]);
    expect(enBody.response_format).toEqual({
      type: "audio",
      mime_type: "audio/l16",
      sample_rate: 24000,
    });
    expect(enBody.generation_config).toEqual({ speech_config: [{ voice: "Puck" }] });

    const ptBody = buildGeminiInteractionsTtsBody(
      "gemini-3.8-flash-lite-tts",
      "E aí, beleza?",
      "Fala animado e divertido",
      "Puck"
    );
    expect(ptBody.input[0].content[0].text).toBe("E aí, beleza?");
    expect(ptBody.input[0].content[0].annotations).toEqual([
      { type: "speech_metadata", style: "Fala animado e divertido" },
    ]);

    // Blank style omits annotations cleanly
    const plainBody = buildGeminiInteractionsTtsBody("gemini-3.8-flash-tts", "Hello!", "   ", "Puck");
    expect(plainBody.input[0].content[0].text).toBe("Hello!");
    expect(plainBody.input[0].content[0].annotations).toBeUndefined();
  });

  it("tunes everyday kid voice presets with WSOLA boy pitchShift, plus Gumball & Richard", () => {
    for (const key of ["normal", "ninja", "gamer"] as const) {
      const preset = DEFAULT_CONFIG.voicePresets[key];
      expect(preset.pitch).toBeGreaterThanOrEqual(1.6);
      expect(preset.audioFx?.pitchShift).toBeGreaterThanOrEqual(1.35);
      expect(preset.audioFx?.speed).toBeGreaterThanOrEqual(0.95);
      expect(preset.audioFx?.speed).toBeLessThanOrEqual(1.1);
      expect(preset.audioFx?.kidBright).toBe(true);
    }

    const gumball = DEFAULT_CONFIG.voicePresets.gumball;
    expect(gumball.audioFx?.pitchShift).toBeGreaterThanOrEqual(1.4);
    expect(gumball.audioFx?.kidBright).toBe(true);

    const richard = DEFAULT_CONFIG.voicePresets.richard;
    expect(richard.audioFx?.pitchShift).toBeLessThan(0.9);
    expect(richard.audioFx?.warmBass).toBe(true);
    expect(richard.audioFx?.kidBright).toBe(false);
  });

  it("time-stretches audio cleanly via WSOLA without clipping or changing pitch", () => {
    const sr = 24000;
    const len = sr; // 1 second
    const sine = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      sine[i] = Math.sin((2 * Math.PI * 200 * i) / sr);
    }

    // Unity stretch returns input unchanged
    expect(wsolaTimeStretch(sine, 1.0, sr)).toBe(sine);

    // 1.42x stretch preserves energy and produces ~1.42x length
    const stretched = wsolaTimeStretch(sine, 1.42, sr);
    expect(stretched.length).toBeGreaterThan(Math.round(len * 1.4));
    expect(stretched.length).toBeLessThan(Math.round(len * 1.44));

    let peak = 0;
    for (let i = 0; i < stretched.length; i++) {
      expect(Number.isFinite(stretched[i])).toBe(true);
      const abs = Math.abs(stretched[i]);
      if (abs > peak) peak = abs;
    }
    expect(peak).toBeGreaterThan(0.85);
    expect(peak).toBeLessThanOrEqual(1.05);
  });

  it("picks the configured systemVoice for the active language and falls back cleanly", () => {
    const enA = { name: "English A", lang: "en-US", voiceURI: "en-a" } as SpeechSynthesisVoice;
    const enB = { name: "English B", lang: "en-GB", voiceURI: "en-b" } as SpeechSynthesisVoice;
    const ptA = { name: "Portuguese A", lang: "pt-BR", voiceURI: "pt-a" } as SpeechSynthesisVoice;
    const ptB = { name: "Portuguese B", lang: "pt-PT", voiceURI: "pt-b" } as SpeechSynthesisVoice;

    const spoken: Array<{ voice: SpeechSynthesisVoice | null; pitch: number; rate: number }> = [];

    vi.stubGlobal("SpeechSynthesisUtterance", MockUtterance);
    vi.stubGlobal("window", {
      speechSynthesis: {
        getVoices: () => [enA, enB, ptA, ptB],
        cancel: () => {},
        speak: (utter: MockUtterance) => {
          spoken.push({ voice: utter.voice, pitch: utter.pitch, rate: utter.rate });
        },
        addEventListener: () => {},
      },
    });

    const settings = structuredClone(DEFAULT_CONFIG);
    settings.voicePreset = "pirate";
    settings.systemVoice = { en: "en-b", pt: "pt-b" };

    const voice = new Voice(settings);
    expect(voice.getAvailableVoices("en").map((v) => v.voiceURI)).toEqual(["en-a", "en-b"]);

    voice.speak("Ahoy!", "en");
    expect(spoken[0].voice?.voiceURI).toBe("en-b");
    expect(spoken[0].pitch).toBe(DEFAULT_CONFIG.voicePresets.pirate.pitch);
    expect(spoken[0].rate).toBe(DEFAULT_CONFIG.voicePresets.pirate.rate);

    voice.speak("Olá!", "pt");
    expect(spoken[1].voice?.voiceURI).toBe("pt-b");

    // Wrong-language URI or missing URI falls back to default language match (en-US / pt-BR)
    voice.setSystemVoice("en", "pt-a");
    voice.speak("Fallback!", "en");
    expect(spoken[2].voice?.voiceURI).toBe("en-a");

    voice.setSystemVoice("pt", "missing-uri");
    voice.speak("Oi!", "pt");
    expect(spoken[3].voice?.voiceURI).toBe("pt-a");
  });

  it("prefers local human browser voices over remote pitch-ignoring Google voices and robotic macOS voices in Auto mode", () => {
    const albert = { name: "Albert", lang: "en-US", voiceURI: "albert", localService: true } as SpeechSynthesisVoice;
    const eddy = { name: "Eddy (English (US))", lang: "en-US", voiceURI: "eddy-en", localService: true } as SpeechSynthesisVoice;
    const zarvox = { name: "Zarvox", lang: "en-US", voiceURI: "zarvox", localService: true } as SpeechSynthesisVoice;
    const samantha = { name: "Samantha", lang: "en-US", voiceURI: "samantha", localService: true } as SpeechSynthesisVoice;
    const googleEn = { name: "Google US English", lang: "en-US", voiceURI: "google-en", localService: false } as SpeechSynthesisVoice;

    const eddyPt = { name: "Eddy (Portuguese (Brazil))", lang: "pt-BR", voiceURI: "eddy-pt", localService: true } as SpeechSynthesisVoice;
    const luciana = { name: "Luciana", lang: "pt-BR", voiceURI: "luciana", localService: true } as SpeechSynthesisVoice;
    const googlePt = { name: "Google português do Brasil", lang: "pt-BR", voiceURI: "google-pt", localService: false } as SpeechSynthesisVoice;

    expect(scoreBrowserVoice(samantha, "en")).toBeGreaterThan(scoreBrowserVoice(googleEn, "en"));
    expect(scoreBrowserVoice(googleEn, "en")).toBeGreaterThan(scoreBrowserVoice(albert, "en"));
    expect(scoreBrowserVoice(samantha, "en")).toBeGreaterThan(scoreBrowserVoice(zarvox, "en"));
    expect(scoreBrowserVoice(luciana, "pt")).toBeGreaterThan(scoreBrowserVoice(googlePt, "pt"));
    expect(scoreBrowserVoice(googlePt, "pt")).toBeGreaterThan(scoreBrowserVoice(eddyPt, "pt"));

    const spoken: Array<{ voice: SpeechSynthesisVoice | null; pitch: number }> = [];

    vi.stubGlobal("SpeechSynthesisUtterance", MockUtterance);
    vi.stubGlobal("window", {
      speechSynthesis: {
        getVoices: () => [albert, eddy, zarvox, samantha, googleEn, eddyPt, luciana, googlePt],
        cancel: () => {},
        speak: (utter: MockUtterance) => {
          spoken.push({ voice: utter.voice, pitch: utter.pitch });
        },
        addEventListener: () => {},
      },
    });

    const settings = structuredClone(DEFAULT_CONFIG);
    settings.geminiApiKey = "";
    settings.browserPitchBoost = 1.1;
    settings.voicePitchBoost = 0.8; // AI pitch boost must NOT distort browser fallback pitch
    const voice = new Voice(settings);

    expect(voice.getAvailableVoices("en").map((v) => v.name)).toEqual([
      "Samantha",
      "Google US English",
      "Albert",
      "Eddy (English (US))",
      "Zarvox",
    ]);

    voice.speak("Hello!", "en");
    expect(spoken[0].voice?.name).toBe("Samantha");
    expect(spoken[0].pitch).toBeCloseTo(DEFAULT_CONFIG.voicePresets.normal.pitch * 1.1, 4);
    expect(voice.lastStatus).toBe("📱 Browser (Samantha)");
    expect(voice.voiceState.activeEngine).toBe("browser");
    expect(voice.voiceState.source).toBe("browser-primary");

    voice.speak("Oi!", "pt");
    expect(spoken[1].voice?.name).toBe("Luciana");
  });

  it("prefers local boy-like en-US and pt-BR voices closest to the default Puck AI voice in Auto mode", () => {
    const aaron = { name: "Aaron", lang: "en-US", voiceURI: "aaron", localService: true } as SpeechSynthesisVoice;
    const samantha = { name: "Samantha", lang: "en-US", voiceURI: "samantha", localService: true } as SpeechSynthesisVoice;
    const daniel = { name: "Daniel", lang: "en-GB", voiceURI: "daniel", localService: true } as SpeechSynthesisVoice;
    const serena = { name: "Serena", lang: "en-GB", voiceURI: "serena", localService: true } as SpeechSynthesisVoice;
    const ukFemale = {
      name: "Google UK English Female",
      lang: "en-GB",
      voiceURI: "uk-female",
      localService: false,
    } as SpeechSynthesisVoice;
    const ukMale = {
      name: "Google UK English Male",
      lang: "en-GB",
      voiceURI: "uk-male",
      localService: false,
    } as SpeechSynthesisVoice;
    const androidEnMale = {
      name: "en-us-x-iom-local",
      lang: "en-US",
      voiceURI: "en-us-x-iom-local",
      localService: true,
    } as SpeechSynthesisVoice;
    const androidEnFemale = {
      name: "en-us-x-sfg-local",
      lang: "en-US",
      voiceURI: "en-us-x-sfg-local",
      localService: true,
    } as SpeechSynthesisVoice;
    const felipe = { name: "Felipe", lang: "pt-BR", voiceURI: "felipe", localService: true } as SpeechSynthesisVoice;
    const luciana = { name: "Luciana", lang: "pt-BR", voiceURI: "luciana", localService: true } as SpeechSynthesisVoice;
    const androidPtMale = {
      name: "pt-br-x-ptd-local",
      lang: "pt-BR",
      voiceURI: "pt-br-x-ptd-local",
      localService: true,
    } as SpeechSynthesisVoice;
    const androidPtFemale = {
      name: "pt-br-x-afs-local",
      lang: "pt-BR",
      voiceURI: "pt-br-x-afs-local",
      localService: true,
    } as SpeechSynthesisVoice;
    const americaGeneric = {
      name: "English (America)",
      lang: "en-US",
      voiceURI: "en-america",
      localService: true,
    } as SpeechSynthesisVoice;

    // US boy-like male voice beats US female and British voices
    expect(scoreBrowserVoice(aaron, "en")).toBeGreaterThan(scoreBrowserVoice(samantha, "en"));
    expect(scoreBrowserVoice(samantha, "en")).toBeGreaterThan(scoreBrowserVoice(daniel, "en"));
    expect(scoreBrowserVoice(daniel, "en")).toBeGreaterThan(scoreBrowserVoice(serena, "en"));

    // Android local male TTS IDs beat female ones in both EN and PT-BR
    expect(scoreBrowserVoice(androidEnMale, "en")).toBeGreaterThan(
      scoreBrowserVoice(androidEnFemale, "en")
    );
    expect(scoreBrowserVoice(androidPtMale, "pt")).toBeGreaterThan(
      scoreBrowserVoice(androidPtFemale, "pt")
    );

    // PT-BR male voice beats PT-BR female voice
    expect(scoreBrowserVoice(felipe, "pt")).toBeGreaterThan(scoreBrowserVoice(luciana, "pt"));

    // Word-boundary safety: "Female" must not match "male", and "America" must not match "eric"
    expect(scoreBrowserVoice(ukMale, "en")).toBeGreaterThan(scoreBrowserVoice(ukFemale, "en"));
    expect(scoreBrowserVoice(aaron, "en")).toBeGreaterThan(scoreBrowserVoice(americaGeneric, "en"));
  });

  it("parses sample rate and decodes 16-bit PCM audio cleanly", () => {
    expect(parseSampleRateFromMime("audio/L16;codec=pcm;rate=24000")).toBe(24000);
    expect(parseSampleRateFromMime("audio/pcm;rate=16000")).toBe(16000);
    expect(parseSampleRateFromMime("")).toBe(24000);

    // Little-endian signed 16-bit samples: 0, +16384 (~0.5), -32768 (-1.0)
    const pcmBytes = new Uint8Array([0x00, 0x00, 0x00, 0x40, 0x00, 0x80]);
    const floats = decodePcm16ToFloat32(pcmBytes);
    expect(floats).toHaveLength(3);
    expect(floats[0]).toBeCloseTo(0, 5);
    expect(floats[1]).toBeCloseTo(0.5, 5);
    expect(floats[2]).toBeCloseTo(-1.0, 5);
  });

  it("uses Gemini TTS when aiVoiceEnabled and geminiApiKey are set, applies audioFx playbackRate, and falls back to browser speech on error", async () => {
    const startedSources: Array<{ playbackRate: number }> = [];
    const fallbackSpoken: string[] = [];
    const channelData = new Float32Array(2);
    vi.spyOn(console, "warn").mockImplementation(() => {});

    const MockAudioContext = createMockAudioContextClass({
      channelData,
      onStart: (src) => startedSources.push({ playbackRate: src.playbackRate.value }),
    });

    const fetchMock = vi.fn(async (_url: string, _init?: RequestInit) => makeOkAudioResponse());

    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("SpeechSynthesisUtterance", MockUtterance);
    vi.stubGlobal("window", {
      AudioContext: MockAudioContext,
      speechSynthesis: {
        getVoices: () => [{ name: "Samantha", lang: "en-US", voiceURI: "samantha" }],
        cancel: () => {},
        speak: (utter: MockUtterance) => {
          fallbackSpoken.push(utter.text);
        },
        addEventListener: () => {},
      },
    });

    const settings = structuredClone(DEFAULT_CONFIG);
    settings.geminiApiKey = "test-gemini-key";
    settings.aiVoiceEnabled = true;
    settings.voicePreset = "pirate";

    const statuses: string[] = [];
    const voice = new Voice(settings, undefined, undefined, (s) => statuses.push(s));
    voice.speak("Ahoy matey!", "en");

    await vi.waitFor(() => expect(startedSources).toHaveLength(1));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [reqUrl, reqInit] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(reqUrl).toBe(
      "https://generativelanguage.googleapis.com/v1beta/interactions?key=test-gemini-key"
    );
    const reqBody = JSON.parse(String(reqInit.body));
    expect(reqBody.model).toBe(GEMINI_TTS_MODEL);
    expect(reqBody.response_format).toEqual({
      type: "audio",
      mime_type: "audio/l16",
      sample_rate: 24000,
    });
    expect(reqBody.generation_config.speech_config[0].voice).toBe("Puck");
    expect(reqBody.input[0].content[0].text).toBe("Ahoy matey!");
    expect(reqBody.input[0].content[0].annotations).toEqual([
      {
        type: "speech_metadata",
        style: DEFAULT_CONFIG.voicePresets.pirate.stylePrompt,
      },
    ]);
    expect(startedSources[0].playbackRate).toBe(DEFAULT_CONFIG.voicePresets.pirate.audioFx?.pitchShift);
    expect(channelData[1]).toBeCloseTo(0.5, 5);
    expect(fallbackSpoken).toHaveLength(0);
    expect(voice.lastStatus).toBe("✨ Gemini AI (Puck · 132%)");

    // Re-pitching cached raw PCM with voicePitchBoost hits cache (zero extra fetch!)
    settings.voicePitchBoost = 1.1;
    voice.speak("Ahoy matey!", "en");
    await vi.waitFor(() => expect(startedSources).toHaveLength(2));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(startedSources[1].playbackRate).toBeCloseTo(
      (DEFAULT_CONFIG.voicePresets.pirate.audioFx?.pitchShift ?? 1) * 1.1,
      4
    );

    // Preset with higher cartoon pitchShift applies multiplied playbackRate
    voice.setPreset("helium");
    voice.speak("Up like a balloon!", "en");
    await vi.waitFor(() => expect(startedSources).toHaveLength(3));
    expect(startedSources[2].playbackRate).toBeCloseTo(
      (DEFAULT_CONFIG.voicePresets.helium.audioFx?.pitchShift ?? 1) * 1.1,
      4
    );

    // Simulate network failure -> automatic fallback to browser speechSynthesis + status report
    fetchMock.mockImplementationOnce(async () => ({ ok: false, status: 503 }) as never);
    voice.speak("Backup line!", "en");
    await vi.waitFor(() => expect(fallbackSpoken).toEqual(["Backup line!"]));
    expect(statuses[statuses.length - 1]).toContain("📱 Browser (Samantha) — fallback:");
  });

  it("decodes audio/wav and fails over on 429 TTS models", async () => {
    expect(GEMINI_TTS_MODEL).toBe("gemini-3.8-flash-lite-tts");
    expect(GEMINI_TTS_FALLBACK_MODELS).toContain("gemini-3.8-flash-tts");

    const startedSources: Array<{ playbackRate: number }> = [];
    const MockAudioContext = createMockAudioContextClass({
      wavSamples: new Float32Array([0.1, -0.2, 0.3, -0.4]),
      onStart: (src) => startedSources.push({ playbackRate: src.playbackRate.value }),
    });

    const fakeWavBase64 = btoa("RIFFWAVE");
    const fetchMock = vi
      .fn()
      // First model (gemini-3.8-flash-lite-tts) returns 429 -> fails over to gemini-3.8-flash-tts
      .mockResolvedValueOnce({ ok: false, status: 429 })
      .mockResolvedValueOnce(makeOkAudioResponse(fakeWavBase64, "audio/wav"));

    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("window", {
      location: { protocol: "http:" },
      AudioContext: MockAudioContext,
    });

    const settings = structuredClone(DEFAULT_CONFIG);
    settings.geminiApiKey = '"AQ.Ab8RN6TestKey"';
    settings.aiVoiceEnabled = true;
    settings.voicePreset = "gumball";

    const voice = new Voice(settings);
    voice.speak("WAIT A SECOND!", "en");

    await vi.waitFor(() => expect(startedSources).toHaveLength(1));
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const [firstUrl, firstInit] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    const [secondUrl, secondInit] = fetchMock.mock.calls[1] as unknown as [string, RequestInit];
    expect(firstUrl).toBe(
      "https://generativelanguage.googleapis.com/v1beta/interactions?key=AQ.Ab8RN6TestKey"
    );
    expect(secondUrl).toBe(
      "https://generativelanguage.googleapis.com/v1beta/interactions?key=AQ.Ab8RN6TestKey"
    );
    expect(startedSources[0].playbackRate).toBe(DEFAULT_CONFIG.voicePresets.gumball.audioFx?.pitchShift);
    const firstBody = JSON.parse(String(firstInit.body));
    const secondBody = JSON.parse(String(secondInit.body));
    expect(firstBody.model).toBe(GEMINI_TTS_MODEL);
    expect(firstBody.input[0].content[0].text).toBe("WAIT A SECOND!");
    expect(secondBody.model).toBe("gemini-3.8-flash-tts");
    expect(secondBody.input[0].content[0].text).toBe("WAIT A SECOND!");
  });

  it("pipelines streamed TTS segments sequentially without concurrent bursts, keeps isSpeaking continuous, and cancels cleanly on stop()", async () => {
    const createdSources: MockAudioSource[] = [];
    const speakingTransitions: boolean[] = [];

    const MockAudioContext = createMockAudioContextClass({
      onCreateSource: (src) => createdSources.push(src),
    });

    const fetchMock = vi.fn(async (_url: string, _init?: RequestInit) => makeOkAudioResponse());

    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("window", { AudioContext: MockAudioContext });

    const settings = structuredClone(DEFAULT_CONFIG);
    settings.geminiApiKey = "test-key";
    settings.aiVoiceEnabled = true;

    const voice = new Voice(settings, (speaking) => speakingTransitions.push(speaking));
    const token = voice.startStream("en");
    voice.pushStreamSegment("First sentence is ready right away!", "en", token);
    voice.pushStreamSegment("Second sentence is prefetched while first plays!", "en", token);
    voice.finishStream(token);

    // Only 1 TTS fetch starts initially (no concurrent 429-triggering burst!)
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await vi.waitFor(() => expect(createdSources).toHaveLength(1));
    expect(speakingTransitions).toEqual([true]);
    expect(voice.isSpeaking).toBe(true);
    // While segment 1 is playing, segment 2's fetch has already been kicked off in the background
    expect(fetchMock).toHaveBeenCalledTimes(2);

    // Finishing segment 1 starts segment 2 without toggling isSpeaking to false
    createdSources[0].onended?.();
    await vi.waitFor(() => expect(createdSources).toHaveLength(2));
    expect(speakingTransitions).toEqual([true]);
    expect(voice.isSpeaking).toBe(true);

    // Finishing segment 2 after finishStream() ends speaking
    createdSources[1].onended?.();
    await vi.waitFor(() => expect(voice.isSpeaking).toBe(false));
    expect(speakingTransitions).toEqual([true, false]);

    // Verify stop() aborts pending segments and does not start segment 2
    let abortCount = 0;
    fetchMock.mockImplementationOnce(
      (_url: string, init?: RequestInit) =>
        new Promise((_resolve, reject) => {
          init?.signal?.addEventListener("abort", () => {
            abortCount += 1;
            reject(new Error("aborted"));
          });
        })
    );
    const token2 = voice.startStream("en");
    voice.pushStreamSegment("Interrupt me mid-flight!", "en", token2);
    voice.stop();
    expect(abortCount).toBe(1);
    expect(createdSources).toHaveLength(2);
  });

  it("keeps Richard's full sample line in one TTS take and does not latch or cache transient 429 fallbacks", async () => {
    const startedSources: number[] = [];
    const MockAudioContext = createMockAudioContextClass({
      onStart: () => startedSources.push(1),
    });

    const okAudioResponse = makeOkAudioResponse();
    const fetchMock = vi
      .fn()
      // Call 1: transient 429 on gemini-3.8-flash-lite-tts -> falls back to gemini-3.8-flash-tts
      .mockResolvedValueOnce({ ok: false, status: 429 })
      .mockResolvedValueOnce(okAudioResponse)
      // Call 2 (same text!): must NOT serve poisoned 429 fallback from cache and must retry gemini-3.8-flash-lite-tts!
      .mockResolvedValueOnce(okAudioResponse);

    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("window", { AudioContext: MockAudioContext });

    const settings = structuredClone(DEFAULT_CONFIG);
    settings.geminiApiKey = "test-key";
    settings.aiVoiceEnabled = true;
    settings.voicePreset = "richard";

    const voice = new Voice(settings);
    const richardLine = VOICE_PRESET_META.richard.sampleEn;
    expect(richardLine.length).toBeGreaterThan(90);

    voice.speak(richardLine, "en");
    await vi.waitFor(() => expect(startedSources).toHaveLength(1));
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(
      JSON.parse(String((fetchMock.mock.calls[0] as unknown as [string, RequestInit])[1].body)).model
    ).toBe(GEMINI_TTS_MODEL);
    expect(
      JSON.parse(String((fetchMock.mock.calls[1] as unknown as [string, RequestInit])[1].body)).model
    ).toBe("gemini-3.8-flash-tts");

    // Repeating Richard's sample line should retry GEMINI_TTS_MODEL and then cache the clean result
    voice.speak(richardLine, "en");
    await vi.waitFor(() => expect(startedSources).toHaveLength(2));
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(
      JSON.parse(String((fetchMock.mock.calls[2] as unknown as [string, RequestInit])[1].body)).model
    ).toBe(GEMINI_TTS_MODEL);

    // Third call hits cache cleanly (zero extra fetches)
    voice.speak(richardLine, "en");
    await vi.waitFor(() => expect(startedSources).toHaveLength(3));
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("tracks isBusy across fetch and playback and clears immediately on stop()", async () => {
    const createdSources: MockAudioSource[] = [];
    const MockAudioContext = createMockAudioContextClass({
      onCreateSource: (src) => createdSources.push(src),
    });

    let resolveFetch!: (val: unknown) => void;
    const fetchMock = vi.fn(
      () =>
        new Promise((resolve) => {
          resolveFetch = resolve;
        })
    );

    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("window", { AudioContext: MockAudioContext });

    const settings = structuredClone(DEFAULT_CONFIG);
    settings.geminiApiKey = "test-key";
    settings.aiVoiceEnabled = true;

    const voice = new Voice(settings);
    expect(voice.isBusy).toBe(false);

    voice.speak("Hello!", "en");
    expect(voice.isBusy).toBe(true);

    resolveFetch(makeOkAudioResponse());

    await vi.waitFor(() => expect(createdSources).toHaveLength(1));
    expect(voice.isBusy).toBe(true);

    createdSources[0].onended?.();
    await vi.waitFor(() => expect(voice.isBusy).toBe(false));

    // stop() while fetch is pending immediately clears isBusy
    fetchMock.mockImplementationOnce(() => new Promise(() => {}));
    voice.speak("Interruptible!", "en");
    expect(voice.isBusy).toBe(true);
    voice.stop();
    expect(voice.isBusy).toBe(false);
  });

  it("reuses a cached stroke line for the same preset on 429 and keeps presets isolated", async () => {
    const startedSources: Array<{ playbackRate: number }> = [];
    const MockAudioContext = createMockAudioContextClass({
      onStart: (src) => startedSources.push({ playbackRate: src.playbackRate.value }),
    });

    const okAudioResponse = makeOkAudioResponse();
    const fetchMock = vi
      .fn()
      // 1st stroke reaction succeeds on primary model and caches line A
      .mockResolvedValueOnce(okAudioResponse)
      // 2nd stroke reaction picks line B and hits 429 -> reuses cached line A without calling fallback model
      .mockResolvedValueOnce({ ok: false, status: 429 })
      // 3rd stroke reaction after switching preset must fetch fresh audio (NOT reuse old preset cache)
      .mockResolvedValueOnce(okAudioResponse);

    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("window", { AudioContext: MockAudioContext });
    const randomSpy = vi.spyOn(Math, "random");

    const settings = structuredClone(DEFAULT_CONFIG);
    settings.geminiApiKey = "test-key";
    settings.aiVoiceEnabled = true;
    settings.voicePreset = "gumball";

    const voice = new Voice(settings);
    const lines = ["Stroke line A", "Stroke line B"];

    // 1st call: picks index 0 ("Stroke line A")
    randomSpy.mockReturnValueOnce(0.0);
    const chosen1: string[] = [];
    voice.speakReaction(lines, "en", (line) => chosen1.push(line));
    expect(chosen1).toEqual(["Stroke line A"]);
    await vi.waitFor(() => expect(startedSources).toHaveLength(1));
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // 2nd call: picks index 1 ("Stroke line B"), gets 429 on GEMINI_TTS_MODEL, falls back to cached "Stroke line A"
    randomSpy.mockReturnValueOnce(0.9);
    const chosen2: string[] = [];
    voice.speakReaction(lines, "en", (line) => chosen2.push(line));
    await vi.waitFor(() => expect(startedSources).toHaveLength(2));
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(
      JSON.parse(String((fetchMock.mock.calls[1] as unknown as [string, RequestInit])[1].body)).model
    ).toBe(GEMINI_TTS_MODEL);
    expect(chosen2).toEqual(["Stroke line B", "Stroke line A"]);

    // 3rd call: switch preset to richard -> must NOT reuse gumball's cache
    voice.updateSettings({ ...settings, voicePreset: "richard" });
    randomSpy.mockReturnValueOnce(0.0);
    const chosen3: string[] = [];
    voice.speakReaction(lines, "en", (line) => chosen3.push(line));
    expect(chosen3).toEqual(["Stroke line A"]);
    await vi.waitFor(() => expect(startedSources).toHaveLength(3));
    expect(fetchMock).toHaveBeenCalledTimes(3);
    const thirdBody = JSON.parse(
      String((fetchMock.mock.calls[2] as unknown as [string, RequestInit])[1].body)
    );
    expect(thirdBody.generation_config.speech_config[0].voice).toBe("Umbriel");
  });

  it("cools down after all models return 429, keeps cached clips working, and resets on retry or key change", async () => {
    expect(TTS_RATE_LIMIT_COOLDOWN_MS).toBeGreaterThan(10000);

    const startedSources: number[] = [];
    const fallbackSpoken: string[] = [];
    const MockAudioContext = createMockAudioContextClass({
      onStart: () => startedSources.push(1),
    });

    const okAudioResponse = makeOkAudioResponse();
    const fetchMock = vi
      .fn()
      // 1st line succeeds and gets cached
      .mockResolvedValueOnce(okAudioResponse)
      // 2nd line hits 429 on both 3.8 models -> activates cooldown
      .mockResolvedValueOnce({ ok: false, status: 429 })
      .mockResolvedValueOnce({ ok: false, status: 429 })
      // After clearRateLimitCooldown(), retry succeeds
      .mockResolvedValueOnce(okAudioResponse);

    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("SpeechSynthesisUtterance", MockUtterance);
    vi.stubGlobal("window", {
      AudioContext: MockAudioContext,
      speechSynthesis: {
        getVoices: () => [{ name: "Samantha", lang: "en-US", voiceURI: "samantha" }],
        cancel: () => {},
        speak: (utter: MockUtterance) => {
          fallbackSpoken.push(utter.text);
        },
        addEventListener: () => {},
      },
    });

    const settings = structuredClone(DEFAULT_CONFIG);
    settings.geminiApiKey = "key-1";
    settings.aiVoiceEnabled = true;
    settings.voicePreset = "richard";

    const voice = new Voice(settings, undefined, undefined, undefined, { cooldownMs: 60_000 });
    voice.speak("Cached line", "en");
    await vi.waitFor(() => expect(startedSources).toHaveLength(1));
    expect(fetchMock).toHaveBeenCalledTimes(1);

    // Exhaust both 3.8 models with 429 -> enters cooldown
    voice.speak("Uncached line 1", "en");
    await vi.waitFor(() => expect(fallbackSpoken).toEqual(["Uncached line 1"]));
    expect(fetchMock).toHaveBeenCalledTimes(3);

    // During cooldown: uncached line makes ZERO fetch calls and reports cooling down
    voice.speak("Uncached line 2", "en");
    await vi.waitFor(() =>
      expect(fallbackSpoken).toEqual(["Uncached line 1", "Uncached line 2"])
    );
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(voice.lastStatus).toContain("cooling down");

    // During cooldown: cached clip & speakReaction still play via Gemini AI with ZERO fetch calls!
    voice.speakReaction(["Cached line", "Uncached stroke"], "en");
    await vi.waitFor(() => expect(startedSources).toHaveLength(2));
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(voice.lastStatus).toContain("✨ Gemini AI");

    // Explicit clearRateLimitCooldown() resumes Gemini calls
    voice.clearRateLimitCooldown();
    voice.speak("After manual retry", "en");
    await vi.waitFor(() => expect(startedSources).toHaveLength(3));
    expect(fetchMock).toHaveBeenCalledTimes(4);

    // Changing geminiApiKey also clears cooldown (trigger 429 on both 3.8 models again first)
    fetchMock
      .mockResolvedValueOnce({ ok: false, status: 429 })
      .mockResolvedValueOnce({ ok: false, status: 429 })
      .mockResolvedValueOnce(okAudioResponse);
    voice.speak("Trigger cooldown again", "en");
    await vi.waitFor(() => expect(voice.isCoolingDown).toBe(true));
    expect(isVoiceQuotaExhausted(voice.voiceState)).toBe(true);
    voice.updateSettings({ ...settings, geminiApiKey: "key-2" });
    expect(voice.isCoolingDown).toBe(false);
    voice.speak("New key line", "en");
    await vi.waitFor(() => expect(startedSources).toHaveLength(4));
    expect(fetchMock).toHaveBeenCalledTimes(7);
  });

  it("remembers 404 TTS models and skips them on subsequent uncached calls", async () => {
    const startedSources: number[] = [];
    const MockAudioContext = createMockAudioContextClass({
      onStart: () => startedSources.push(1),
    });

    const okAudioResponse = makeOkAudioResponse();
    const fetchMock = vi
      .fn()
      // Call 1: primary 404, fallback-1 200
      .mockResolvedValueOnce({ ok: false, status: 404 })
      .mockResolvedValueOnce(okAudioResponse)
      // Call 2: primary was marked 404 so it is skipped; starts straight at fallback-1 (200)
      .mockResolvedValueOnce(okAudioResponse);

    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("window", { AudioContext: MockAudioContext });

    const settings = structuredClone(DEFAULT_CONFIG);
    settings.geminiApiKey = "test-key";
    settings.aiVoiceEnabled = true;

    const voice = new Voice(settings);
    voice.speak("First line", "en");
    await vi.waitFor(() => expect(startedSources).toHaveLength(1));
    expect(fetchMock).toHaveBeenCalledTimes(2);

    voice.speak("Second line", "en");
    await vi.waitFor(() => expect(startedSources).toHaveLength(2));
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(
      JSON.parse(String((fetchMock.mock.calls[2] as unknown as [string, RequestInit])[1].body)).model
    ).toBe(GEMINI_TTS_FALLBACK_MODELS[0]);
  });

  it("emits structured VoiceState for ai-live, ai-cache, browser-fallback, and browser-primary preview", async () => {
    const startedSources: MockAudioSource[] = [];
    const browserUtterances: MockUtterance[] = [];
    vi.spyOn(console, "warn").mockImplementation(() => {});

    const MockAudioContext = createMockAudioContextClass({
      onStart: (src) => startedSources.push(src),
    });
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(makeOkAudioResponse())
      .mockResolvedValueOnce({ ok: false, status: 503 });

    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("SpeechSynthesisUtterance", MockUtterance);
    vi.stubGlobal("window", {
      AudioContext: MockAudioContext,
      speechSynthesis: {
        getVoices: () => [{ name: "Samantha", lang: "en-US", voiceURI: "samantha", localService: true }],
        cancel: () => {},
        speak: (utter: MockUtterance) => {
          browserUtterances.push(utter);
          utter.onstart?.();
        },
        addEventListener: () => {},
      },
    });

    const settings = structuredClone(DEFAULT_CONFIG);
    settings.geminiApiKey = "test-state-key";
    settings.aiVoiceEnabled = true;

    const states: VoiceState[] = [];
    const voice = new Voice(settings, undefined, undefined, undefined, {
      onStateChange: (s) => states.push(s),
    });

    // 1. Live Gemini AI playback
    voice.speak("Hello live AI!", "en");
    await vi.waitFor(() => expect(startedSources).toHaveLength(1));
    expect(states[states.length - 1]).toMatchObject({
      activeEngine: "ai",
      source: "ai-live",
    });

    // 2. Cached Gemini AI playback (same line)
    voice.speak("Hello live AI!", "en");
    await vi.waitFor(() => expect(startedSources).toHaveLength(2));
    expect(states[states.length - 1]).toMatchObject({
      activeEngine: "ai",
      source: "ai-cache",
    });

    // 3. Fallback to Browser when Gemini errors
    voice.speak("Fallback sentence!", "en");
    await vi.waitFor(() => expect(browserUtterances).toHaveLength(1));
    expect(states[states.length - 1]).toMatchObject({
      activeEngine: "browser",
      source: "browser-fallback",
      fallbackReason: "error",
      voiceLabel: "Samantha",
    });

    // 4. Explicit browser preview keeps aiVoiceEnabled untouched
    voice.speakBrowserPreview("Testing backup!", "en");
    expect(browserUtterances).toHaveLength(2);
    expect(states[states.length - 1]).toMatchObject({
      activeEngine: "browser",
      source: "browser-primary",
      voiceLabel: "Samantha",
    });
    expect(voice.canUseAiVoice()).toBe(true);
  });

  it("awaits browser fallback playback before starting the next AI segment so voices never overlap", async () => {
    const startedSources: MockAudioSource[] = [];
    const browserUtterances: MockUtterance[] = [];
    vi.spyOn(console, "warn").mockImplementation(() => {});

    const MockAudioContext = createMockAudioContextClass({
      onStart: (src) => startedSources.push(src),
    });
    const fetchMock = vi
      .fn()
      // Segment 1 fails -> falls back to browser
      .mockResolvedValueOnce({ ok: false, status: 500 })
      // Segment 2 succeeds -> plays via Gemini AI
      .mockResolvedValueOnce(makeOkAudioResponse());

    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("SpeechSynthesisUtterance", MockUtterance);
    vi.stubGlobal("window", {
      AudioContext: MockAudioContext,
      speechSynthesis: {
        getVoices: () => [{ name: "Samantha", lang: "en-US", voiceURI: "samantha", localService: true }],
        cancel: () => {},
        speak: (utter: MockUtterance) => {
          browserUtterances.push(utter);
          utter.onstart?.();
        },
        addEventListener: () => {},
      },
    });

    const settings = structuredClone(DEFAULT_CONFIG);
    settings.geminiApiKey = "test-overlap-key";
    settings.aiVoiceEnabled = true;

    const voice = new Voice(settings);
    const token = voice.startStream("en");
    voice.pushStreamSegment("First segment falls back.", "en", token);
    voice.pushStreamSegment("Second segment uses AI.", "en", token);
    voice.finishStream(token);

    // Wait for segment 1 browser utterance to start
    await vi.waitFor(() => expect(browserUtterances).toHaveLength(1));
    // Segment 2's AI audio must NOT start while browser utterance 1 is still talking!
    await Promise.resolve();
    expect(startedSources).toHaveLength(0);

    // Once browser utterance 1 finishes, segment 2's AI audio starts cleanly
    browserUtterances[0].onend?.();
    await vi.waitFor(() => expect(startedSources).toHaveLength(1));
  });

  it("resolves separated AI and browser preset tuning slices cleanly", () => {
    const customPreset = {
      pitch: 1.5,
      rate: 1.0,
      geminiVoice: "Puck",
      stylePrompt: "Legacy prompt",
      browser: { pitch: 1.2, rate: 0.95 },
      ai: { geminiVoice: "Fenrir", stylePrompt: "Explicit AI prompt" },
    };

    expect(resolveBrowserPresetTuning(customPreset)).toEqual({
      pitch: 1.2,
      rate: 0.95,
      volume: 1.0,
    });
    expect(resolveAiPresetTuning(customPreset)).toMatchObject({
      geminiVoice: "Fenrir",
      stylePrompt: "Explicit AI prompt",
      volume: 1.0,
    });
  });

  it("stops and disconnects the active AI Web Audio source when cancelled or interrupted by a new pitch", async () => {
    const startedSources: MockAudioSource[] = [];
    const MockAudioContext = createMockAudioContextClass({
      onStart: (src) => startedSources.push(src),
    });

    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(makeOkAudioResponse()));
    vi.stubGlobal("window", {
      AudioContext: MockAudioContext,
      speechSynthesis: {
        getVoices: () => [],
        cancel: vi.fn(),
        speak: vi.fn(),
        addEventListener: () => {},
      },
    });

    const settings = structuredClone(DEFAULT_CONFIG);
    settings.geminiApiKey = "test-cancel-key";
    settings.aiVoiceEnabled = true;
    settings.voicePitchBoost = 1.0;

    const voice = new Voice(settings);
    voice.speak("Pitch test sample!", "en");
    await vi.waitFor(() => expect(startedSources).toHaveLength(1));

    const firstSource = startedSources[0];
    expect(firstSource.stop).not.toHaveBeenCalled();

    // Sliding the pitch starts a new preview while the first source is still playing
    settings.voicePitchBoost = 1.25;
    voice.speak("Pitch test sample!", "en");
    await vi.waitFor(() => expect(startedSources).toHaveLength(2));

    expect(firstSource.stop).toHaveBeenCalledTimes(1);
    expect(firstSource.disconnect).toHaveBeenCalledTimes(1);
  });
});
