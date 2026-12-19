import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DEFAULT_EXPRESSION,
  EXPRESSION_RESET_DELAY_MS,
  STANDBY_DELAY_MS,
  getRestingExpression,
  useRobotStore,
} from "../useRobotStore.ts";

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  useRobotStore.setState({
    expression: DEFAULT_EXPRESSION,
    isSpeaking: false,
    isStandby: false,
    drawerOpen: false,
    remoteOpen: false,
    speechText: "",
    voiceStatus: "",
    brainState: { fallbackReason: null, lastReplySource: null },
    brainKeyTestStatus: { state: "idle" },
  });
});

describe("useRobotStore (Zustand shared store)", () => {
  it("initializes safely when window.speechSynthesis fires voiceschanged synchronously", async () => {
    const prevWindow = globalThis.window;
    Object.defineProperty(globalThis, "window", {
      value: {
        speechSynthesis: {
          getVoices: () => [{ voiceURI: "en-test", name: "Test EN", lang: "en-US", localService: true }],
          addEventListener: () => {},
        },
      },
      configurable: true,
    });
    try {
      vi.resetModules();
      const mod = await import("../useRobotStore.ts");
      expect(mod.useRobotStore.getState().availableSystemVoices.length).toBeGreaterThan(0);
    } finally {
      Object.defineProperty(globalThis, "window", {
        value: prevWindow,
        configurable: true,
      });
    }
  });
  it("opens and closes the settings drawer and gaming remote mutually exclusively", () => {
    expect(useRobotStore.getState().drawerOpen).toBe(false);
    expect(useRobotStore.getState().remoteOpen).toBe(false);

    useRobotStore.getState().openSettings();
    expect(useRobotStore.getState().drawerOpen).toBe(true);
    expect(useRobotStore.getState().remoteOpen).toBe(false);

    useRobotStore.getState().openRemote();
    expect(useRobotStore.getState().remoteOpen).toBe(true);
    expect(useRobotStore.getState().drawerOpen).toBe(false);

    useRobotStore.getState().openSettings();
    expect(useRobotStore.getState().drawerOpen).toBe(true);
    expect(useRobotStore.getState().remoteOpen).toBe(false);

    useRobotStore.getState().closeSettings();
    expect(useRobotStore.getState().drawerOpen).toBe(false);

    useRobotStore.getState().openRemote();
    useRobotStore.getState().closeRemote();
    expect(useRobotStore.getState().remoteOpen).toBe(false);
  });

  it("updates expression and speech bubble when selecting an expression", () => {
    useRobotStore.getState().selectExpression("surprised");
    const state = useRobotStore.getState();
    expect(state.expression).toBe("surprised");
    expect(state.speechText).toContain("😮");
  });

  it("updates robot and owner names with safe defaults on blank input", () => {
    useRobotStore.getState().updateName("Astro");
    expect(useRobotStore.getState().settings.robotName).toBe("Astro");

    useRobotStore.getState().updateName("   ");
    expect(useRobotStore.getState().settings.robotName).toBe("Lil Timmy");

    useRobotStore.getState().updateOwnerName("Sam");
    expect(useRobotStore.getState().settings.ownerName).toBe("Sam");

    useRobotStore.getState().updateOwnerName("");
    expect(useRobotStore.getState().settings.ownerName).toBe("Luca");
  });

  it("switches language between English and Brazilian Portuguese", async () => {
    await useRobotStore.getState().runCommand({ action: "lang", arg: "pt" });
    expect(useRobotStore.getState().settings.language).toBe("pt");
    expect(useRobotStore.getState().expression).toBe("excited");

    await useRobotStore.getState().runCommand({ action: "lang", arg: "en" });
    expect(useRobotStore.getState().settings.language).toBe("en");
  });

  it("reacts to petting with the right mood for head taps and gentle strokes", () => {
    useRobotStore.getState().pet("head");
    expect(useRobotStore.getState().expression).toBe("happy");

    useRobotStore.getState().pet("stroke");
    expect(useRobotStore.getState().expression).toBe("love");
  });

  it("automatically switches Lil Timmy's face to match the chat topic", async () => {
    useRobotStore.getState().updateApiKey("");

    await useRobotStore.getState().submitText("tell me about the ocean");
    expect(useRobotStore.getState().expression).toBe("mermaid");

    await useRobotStore.getState().submitText("what did the egyptians build?");
    expect(["pharaoh", "mummy"]).toContain(useRobotStore.getState().expression);
  });

  it("shows a friendly bilingual message instead of raw browser error when cancelling the Bluetooth chooser", async () => {
    const cancelError = new DOMException(
      "User cancelled the requestDevice() chooser.",
      "NotFoundError"
    );
    vi.stubGlobal("navigator", {
      bluetooth: {
        requestDevice: vi.fn().mockRejectedValue(cancelError),
      },
    });

    await useRobotStore.getState().runCommand({ action: "lang", arg: "en" });
    await useRobotStore.getState().toggleBle();
    expect(useRobotStore.getState().speechText).not.toContain("requestDevice");
    expect(useRobotStore.getState().speechText).toContain("simulation mode");

    await useRobotStore.getState().runCommand({ action: "lang", arg: "pt" });
    await useRobotStore.getState().toggleBle();
    expect(useRobotStore.getState().speechText).not.toContain("requestDevice");
    expect(useRobotStore.getState().speechText).toContain("simulação");
  });

  it("shows a friendly bilingual message when Web Bluetooth is unavailable or fails", async () => {
    vi.stubGlobal("navigator", {});

    await useRobotStore.getState().runCommand({ action: "lang", arg: "en" });
    await useRobotStore.getState().toggleBle();
    expect(useRobotStore.getState().speechText).toContain("Chrome");

    await useRobotStore.getState().runCommand({ action: "lang", arg: "pt" });
    await useRobotStore.getState().toggleBle();
    expect(useRobotStore.getState().speechText).toContain("Chrome");

    vi.stubGlobal("navigator", {
      bluetooth: {
        requestDevice: vi.fn().mockRejectedValue(new Error("GATT Server is disconnected")),
      },
    });

    await useRobotStore.getState().runCommand({ action: "lang", arg: "en" });
    await useRobotStore.getState().toggleBle();
    expect(useRobotStore.getState().speechText).not.toContain("GATT");
    expect(useRobotStore.getState().speechText).toContain("Bluetooth");

    await useRobotStore.getState().runCommand({ action: "lang", arg: "pt" });
    await useRobotStore.getState().toggleBle();
    expect(useRobotStore.getState().speechText).not.toContain("GATT");
    expect(useRobotStore.getState().speechText).toContain("Bluetooth");
  });

  it("keeps an action face and caption for a bit, then resets the face and clears the caption", async () => {
    vi.useFakeTimers();
    useRobotStore.getState().updateApiKey("");

    await useRobotStore.getState().submitText("tell me about the ocean");
    expect(useRobotStore.getState().expression).toBe("mermaid");
    expect(useRobotStore.getState().speechText).not.toBe("");

    // Still showing the topic face and caption right before the timeout
    vi.advanceTimersByTime(EXPRESSION_RESET_DELAY_MS - 100);
    expect(useRobotStore.getState().expression).toBe("mermaid");
    expect(useRobotStore.getState().speechText).not.toBe("");

    // Returns to default happy face and clears captions after the timeout
    vi.advanceTimersByTime(100);
    expect(useRobotStore.getState().expression).toBe(DEFAULT_EXPRESSION);
    expect(useRobotStore.getState().speechText).toBe("");
  });

  it("clears captions after the reset delay even when already on the resting happy face", () => {
    vi.useFakeTimers();
    useRobotStore.getState().updateApiKey("");

    useRobotStore.getState().say("Hello friend!", DEFAULT_EXPRESSION);
    expect(useRobotStore.getState().expression).toBe(DEFAULT_EXPRESSION);
    expect(useRobotStore.getState().speechText).toBe("Hello friend!");

    vi.advanceTimersByTime(EXPRESSION_RESET_DELAY_MS - 100);
    expect(useRobotStore.getState().speechText).toBe("Hello friend!");

    vi.advanceTimersByTime(100);
    expect(useRobotStore.getState().expression).toBe(DEFAULT_EXPRESSION);
    expect(useRobotStore.getState().speechText).toBe("");
  });

  it("clears the initial boot greeting caption at the same rate as the face reset", async () => {
    vi.useFakeTimers();
    vi.resetModules();
    const mod = await import("../useRobotStore.ts");

    expect(mod.useRobotStore.getState().speechText).not.toBe("");
    mod.useRobotStore.getState().recordInteraction();

    vi.advanceTimersByTime(EXPRESSION_RESET_DELAY_MS - 100);
    expect(mod.useRobotStore.getState().speechText).not.toBe("");

    vi.advanceTimersByTime(100);
    expect(mod.useRobotStore.getState().speechText).toBe("");
  });

  it("restarts the face reset timer when a new action happens", () => {
    vi.useFakeTimers();

    useRobotStore.getState().selectExpression("pirate");
    expect(useRobotStore.getState().expression).toBe("pirate");

    vi.advanceTimersByTime(EXPRESSION_RESET_DELAY_MS / 2);
    useRobotStore.getState().pet("stroke");
    expect(useRobotStore.getState().expression).toBe("love");

    // First timer would have fired by now, but the new action extended it
    vi.advanceTimersByTime(EXPRESSION_RESET_DELAY_MS / 2 + 100);
    expect(useRobotStore.getState().expression).toBe("love");

    vi.advanceTimersByTime(EXPRESSION_RESET_DELAY_MS / 2);
    expect(useRobotStore.getState().expression).toBe(DEFAULT_EXPRESSION);
  });

  it("waits until Lil Timmy finishes speaking before counting down to reset the face", () => {
    vi.useFakeTimers();
    let activeUtter: { onstart?: () => void; onend?: () => void } | null = null;
    class FakeUtterance {
      lang = "";
      pitch = 1;
      rate = 1;
      volume = 1;
      voice: unknown = null;
      onstart?: () => void;
      onend?: () => void;
      onerror?: () => void;
      constructor(public text: string) {}
    }

    vi.stubGlobal("SpeechSynthesisUtterance", FakeUtterance);
    vi.stubGlobal("window", {
      speechSynthesis: {
        getVoices: () => [],
        cancel: () => {},
        speak: (utter: FakeUtterance) => {
          activeUtter = utter;
          utter.onstart?.();
        },
      },
    });

    useRobotStore.getState().updateApiKey("");
    useRobotStore.getState().say("Whoa, table edge!", "surprised");
    expect(useRobotStore.getState().expression).toBe("surprised");
    expect(useRobotStore.getState().isSpeaking).toBe(true);

    // Even after a long speech, the face and caption stay visible while speaking
    vi.advanceTimersByTime(EXPRESSION_RESET_DELAY_MS * 2);
    expect(useRobotStore.getState().expression).toBe("surprised");
    expect(useRobotStore.getState().speechText).toBe("Whoa, table edge!");

    // Once speaking ends, keep the face and caption for the full delay, then reset both
    (activeUtter as { onend?: () => void } | null)?.onend?.();
    expect(useRobotStore.getState().isSpeaking).toBe(false);
    vi.advanceTimersByTime(EXPRESSION_RESET_DELAY_MS - 100);
    expect(useRobotStore.getState().expression).toBe("surprised");
    expect(useRobotStore.getState().speechText).toBe("Whoa, table edge!");

    vi.advanceTimersByTime(100);
    expect(useRobotStore.getState().expression).toBe(DEFAULT_EXPRESSION);
    expect(useRobotStore.getState().speechText).toBe("");
  });

  it("returns to sleepy ONLY for quota cooldown and auto-wakes when the cooldown expires", async () => {
    vi.useFakeTimers();

    const now = Date.now();
    expect(
      getRestingExpression({
        brainState: { fallbackReason: null, lastReplySource: null },
        voiceStatus: "",
      }, now)
    ).toBe(DEFAULT_EXPRESSION);
    expect(
      getRestingExpression({
        brainState: { fallbackReason: "quota", cooldownEndsAt: now + 30_000, lastReplySource: null },
        voiceStatus: "",
      }, now)
    ).toBe("sleepy");
    // Non-quota fallbacks (offline, invalid-key, temporary error) keep the resting face happy!
    expect(
      getRestingExpression({
        brainState: { fallbackReason: "offline", lastReplySource: null },
        voiceStatus: "",
      }, now)
    ).toBe(DEFAULT_EXPRESSION);
    expect(
      getRestingExpression({
        brainState: { fallbackReason: "invalid-key", lastReplySource: null },
        voiceStatus: "",
      }, now)
    ).toBe(DEFAULT_EXPRESSION);
    expect(
      getRestingExpression({
        brainState: { fallbackReason: "error", lastReplySource: null },
        voiceStatus: "",
      }, now)
    ).toBe(DEFAULT_EXPRESSION);
    expect(
      getRestingExpression({
        brainState: { fallbackReason: null, lastReplySource: null },
        voiceStatus: "📱 Browser (Karen) — fallback: Gemini TTS HTTP 429",
      }, now)
    ).toBe("sleepy");
    expect(
      getRestingExpression({
        brainState: { fallbackReason: null, lastReplySource: null },
        voiceStatus: "",
        voiceState: {
          activeEngine: "browser",
          source: "browser-fallback",
          voiceLabel: "Karen",
          fallbackReason: "quota",
          cooldownEndsAt: now + 30_000,
          statusText: "",
        },
      }, now)
    ).toBe("sleepy");

    // Simulate Gemini Brain returning HTTP 429 with a 20s Retry-After while talking about the ocean
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 429,
        headers: new Headers({ "Retry-After": "20" }),
        text: async () => "",
      })
    );
    useRobotStore.getState().updateApiKey("test-key-429");
    useRobotStore.getState().toggleAiVoice(false);

    await useRobotStore.getState().submitText("tell me about the ocean");
    // Keeps the topic face right after the action and records fallback source
    expect(useRobotStore.getState().brainState.fallbackReason).toBe("quota");
    expect(useRobotStore.getState().brainState.lastReplySource).toBe("fallback");
    expect(useRobotStore.getState().expression).toBe("mermaid");

    // After the expression delay, drifts to sleepy because AI quota is cooling down
    vi.advanceTimersByTime(EXPRESSION_RESET_DELAY_MS);
    expect(useRobotStore.getState().expression).toBe("sleepy");
    expect(useRobotStore.getState().speechText).toBe("");
    expect(useRobotStore.getState().brainState.lastReplySource).toBeNull();

    // Once the remaining 20s cooldown finishes, Lil Timmy automatically wakes back up to happy!
    vi.advanceTimersByTime(13_000);
    expect(useRobotStore.getState().brainState.fallbackReason).toBeNull();
    expect(useRobotStore.getState().expression).toBe(DEFAULT_EXPRESSION);
  });

  it("stays awake while speaking a rate-limited reply and only goes sleepy after speaking finishes", async () => {
    vi.useFakeTimers();

    // Stub SpeechSynthesis so we can control exactly when speaking starts and ends
    let activeUtterance: { onstart?: () => void; onend?: () => void } | null = null;
    vi.stubGlobal("SpeechSynthesisUtterance", class {
      text: string;
      lang = "en-GB";
      pitch = 1;
      rate = 1;
      volume = 1;
      voice: unknown = null;
      onstart?: () => void;
      onend?: () => void;
      onerror?: () => void;
      constructor(text: string) {
        this.text = text;
      }
    });
    vi.stubGlobal("window", {
      speechSynthesis: {
        getVoices: () => [],
        cancel: () => {},
        speak: (u: { onstart?: () => void; onend?: () => void }) => {
          activeUtterance = u;
          u.onstart?.();
        },
        addEventListener: () => {},
      },
    });

    // Simulate Gemini Brain returning HTTP 429 on a general prompt (no special topic mood)
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 429 }));
    useRobotStore.getState().updateApiKey("test-key-429");
    useRobotStore.getState().toggleAiVoice(false);

    await useRobotStore.getState().submitText("tell me something");

    // Quota is exhausted, robot is currently speaking — must NOT be sleepy yet!
    expect(useRobotStore.getState().brainState.fallbackReason).toBe("quota");
    expect(useRobotStore.getState().isSpeaking).toBe(true);
    expect(useRobotStore.getState().expression).not.toBe("sleepy");

    // Even if lots of time passes while still speaking, stay awake
    vi.advanceTimersByTime(EXPRESSION_RESET_DELAY_MS * 2);
    expect(useRobotStore.getState().expression).not.toBe("sleepy");

    // Finish all spoken sentences
    for (let i = 0; i < 10 && useRobotStore.getState().isSpeaking; i += 1) {
      const current = activeUtterance as { onend?: () => void } | null;
      activeUtterance = null;
      current?.onend?.();
      await Promise.resolve();
    }

    expect(useRobotStore.getState().isSpeaking).toBe(false);
    vi.advanceTimersByTime(EXPRESSION_RESET_DELAY_MS);
    expect(useRobotStore.getState().expression).toBe("sleepy");

    // Restore clean store state
    useRobotStore.getState().updateApiKey("");
  });

  it("speaks a multi-sentence AI reply in a single Gemini TTS take so Richard stays consistent", async () => {
    const startedSources: Array<{ playbackRate: number }> = [];
    const { createMockAudioContextClass, makeOkAudioResponse } = await import(
      "../../robot/__tests__/voiceTestHelpers.ts"
    );
    const MockAudioContext = createMockAudioContextClass({
      onStart: (src) => startedSources.push({ playbackRate: src.playbackRate.value }),
    });

    const encoder = new TextEncoder();
    const sseLine = (text: string) =>
      `data: ${JSON.stringify({ candidates: [{ content: { parts: [{ text }] } }] })}\n\n`;

    const ttsRequests: Array<{ url: string; body: Record<string, unknown> }> = [];
    const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
      if (url.includes("streamGenerateContent")) {
        const bodyStream = new ReadableStream<Uint8Array>({
          start(controller) {
            controller.enqueue(
              encoder.encode(sseLine("Uhhhh, donuts are super yummy! "))
            );
            controller.enqueue(
              encoder.encode(sseLine("Let's grab a snack and take a nap on the couch!"))
            );
            controller.close();
          },
        });
        return { ok: true, body: bodyStream };
      }

      ttsRequests.push({
        url,
        body: JSON.parse(String(init?.body ?? "{}")) as Record<string, unknown>,
      });
      return makeOkAudioResponse();
    });

    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("window", {
      AudioContext: MockAudioContext,
      speechSynthesis: {
        getVoices: () => [],
        cancel: () => {},
        speak: () => {},
        addEventListener: () => {},
      },
    });

    useRobotStore.getState().updateApiKey("test-richard-key");
    useRobotStore.getState().toggleAiVoice(true);
    await useRobotStore.getState().runCommand({ action: "voice", arg: "richard" });

    // Wait for the sample clip fetches to fire and then reset request tracking
    await vi.waitFor(() => expect(ttsRequests.length).toBeGreaterThanOrEqual(1));
    ttsRequests.length = 0;

    // Speaking to the robot with a 2-sentence reply should make ONE Gemini TTS call, not two
    await useRobotStore.getState().submitText("What do you want to do today?");
    await vi.waitFor(() => expect(ttsRequests).toHaveLength(1));

    const ttsBody = ttsRequests[0].body as {
      model: string;
      input: Array<{ content: Array<{ text: string; annotations?: Array<{ style: string }> }> }>;
      generation_config: {
        speech_config: Array<{ voice: string }>;
      };
    };
    expect(ttsBody.generation_config.speech_config[0].voice).toBe("Umbriel");
    expect(ttsBody.input[0].content[0].text).toBe(
      "Uhhhh, donuts are super yummy! Let's grab a snack and take a nap on the couch!"
    );

    // Restore clean store state
    await useRobotStore.getState().runCommand({ action: "voice", arg: "normal" });
    useRobotStore.getState().updateApiKey("");
  });

  it("ignores background speech and only answers when called with 'Hey {robotName}'", async () => {
    useRobotStore.getState().updateApiKey("");
    useRobotStore.getState().updateName("Naruto");
    await useRobotStore.getState().runCommand({ action: "lang", arg: "en" });
    useRobotStore.setState({ expression: "happy", speechText: "" });

    // Random room chatter without wake phrase is ignored
    await useRobotStore.getState().handleHeardSpeech("make a surprised face");
    expect(useRobotStore.getState().expression).toBe("happy");
    expect(useRobotStore.getState().speechText).toBe("");

    // Calling "Hey Naruto" + command runs the command
    await useRobotStore.getState().handleHeardSpeech("Hey Naruto, make a surprised face");
    expect(useRobotStore.getState().expression).toBe("surprised");

    // Renaming the robot dynamically updates the wake phrase
    useRobotStore.getState().updateName("Astro");
    useRobotStore.setState({ expression: "happy", speechText: "" });
    await useRobotStore.getState().handleHeardSpeech("Hey Naruto, make a ninja face");
    expect(useRobotStore.getState().expression).toBe("happy");

    await useRobotStore.getState().handleHeardSpeech("Hey Astro, make a ninja face");
    expect(useRobotStore.getState().expression).toBe("ninja");

    // Restore default name
    useRobotStore.getState().updateName("Lil Timmy");
  });

  it("acknowledges bare 'Hey {robotName}' and accepts one immediate follow-up in EN and PT-BR", async () => {
    vi.useFakeTimers();
    useRobotStore.getState().updateApiKey("");
    useRobotStore.getState().updateName("Naruto");
    await useRobotStore.getState().runCommand({ action: "lang", arg: "pt" });
    useRobotStore.setState({ expression: "happy", speechText: "" });

    // Bare wake phrase in Portuguese wakes the robot up
    await useRobotStore.getState().handleHeardSpeech("Ei Naruto.");
    expect(useRobotStore.getState().expression).toBe("surprised");
    expect(useRobotStore.getState().speechText.length).toBeGreaterThan(0);

    // Immediate follow-up command is answered without repeating the wake phrase
    await useRobotStore.getState().handleHeardSpeech("cara de ninja");
    expect(useRobotStore.getState().expression).toBe("ninja");

    // After the follow-up is used, random speech is ignored again
    useRobotStore.setState({ expression: "happy", speechText: "" });
    await useRobotStore.getState().handleHeardSpeech("cara de surpreso");
    expect(useRobotStore.getState().expression).toBe("happy");
    expect(useRobotStore.getState().speechText).toBe("");

    // Restore clean store state
    await useRobotStore.getState().runCommand({ action: "lang", arg: "en" });
    useRobotStore.getState().updateName("Lil Timmy");
  });

  it("auto-starts always-on listening when microphone permission is granted", async () => {
    const startMock = vi.fn();
    class MockSpeechRecognition {
      continuous = false;
      interimResults = false;
      lang = "";
      onresult = null;
      onerror = null;
      onend = null;
      start = startMock;
      stop = vi.fn();
    }

    const prevWindow = globalThis.window;
    Object.defineProperty(globalThis, "window", {
      value: { webkitSpeechRecognition: MockSpeechRecognition },
      configurable: true,
    });
    vi.stubGlobal("navigator", {
      userAgent: "Mozilla/5.0 (Macintosh)",
      permissions: {
        query: vi.fn().mockResolvedValue({ state: "granted" }),
      },
      mediaDevices: {
        getUserMedia: vi.fn(),
      },
    });

    try {
      vi.resetModules();
      const mod = await import("../useRobotStore.ts");
      await mod.useRobotStore.getState().requestMicPermission();
      expect(mod.useRobotStore.getState().isListening).toBe(true);
      expect(startMock).toHaveBeenCalledTimes(1);
    } finally {
      Object.defineProperty(globalThis, "window", {
        value: prevWindow,
        configurable: true,
      });
    }
  });

  it("syncs SpeechRecognition language when switching EN/PT via settings or toggleLanguage", async () => {
    const instances: { lang: string; stop: ReturnType<typeof vi.fn> }[] = [];
    class MockSpeechRecognition {
      continuous = false;
      interimResults = false;
      lang = "";
      onresult = null;
      onerror = null;
      onend = null;
      start = vi.fn();
      stop = vi.fn();

      constructor() {
        instances.push(this);
      }
    }

    const prevWindow = globalThis.window;
    Object.defineProperty(globalThis, "window", {
      value: { webkitSpeechRecognition: MockSpeechRecognition },
      configurable: true,
    });

    try {
      vi.resetModules();
      const mod = await import("../useRobotStore.ts");
      expect(instances[0]?.lang).toBe("en-GB");

      mod.useRobotStore.getState().changeLanguage("pt");
      expect(instances[0]?.lang).toBe("pt-BR");

      mod.useRobotStore.getState().toggleLanguage();
      expect(instances[0]?.lang).toBe("en-GB");
    } finally {
      Object.defineProperty(globalThis, "window", {
        value: prevWindow,
        configurable: true,
      });
    }
  });

  it("enters quiet standby mode after 2.5 minutes without interaction and wakes on interaction", () => {
    vi.useFakeTimers();

    expect(STANDBY_DELAY_MS).toBe(150_000);
    useRobotStore.getState().recordInteraction();
    expect(useRobotStore.getState().isStandby).toBe(false);

    // Still awake just before 2.5 minutes
    vi.advanceTimersByTime(STANDBY_DELAY_MS - 1_000);
    expect(useRobotStore.getState().isStandby).toBe(false);

    // At 2.5 minutes, enters standby with no speech caption
    vi.advanceTimersByTime(1_000);
    expect(useRobotStore.getState().isStandby).toBe(true);
    expect(useRobotStore.getState().speechText).toBe("");

    // Interacting resets standby mode immediately
    useRobotStore.getState().recordInteraction();
    expect(useRobotStore.getState().isStandby).toBe(false);
    expect(useRobotStore.getState().expression).toBe(DEFAULT_EXPRESSION);
  });

  it("enters standby immediately from the Settings test button, closing the drawer and clearing text", () => {
    useRobotStore.getState().openSettings();
    useRobotStore.setState({ speechText: "Hello!" });
    expect(useRobotStore.getState().drawerOpen).toBe(true);

    useRobotStore.getState().enterStandby();
    expect(useRobotStore.getState().isStandby).toBe(true);
    expect(useRobotStore.getState().drawerOpen).toBe(false);
    expect(useRobotStore.getState().speechText).toBe("");
  });

  it("ignores background speech without the wake word during standby, and wakes when called by name", async () => {
    useRobotStore.getState().updateName("Lil Timmy");
    useRobotStore.getState().enterStandby();
    expect(useRobotStore.getState().isStandby).toBe(true);

    // Random chatter without wake word keeps Lil Timmy munching doughnuts in standby
    await useRobotStore.getState().handleHeardSpeech("the weather is nice today");
    expect(useRobotStore.getState().isStandby).toBe(true);
    expect(useRobotStore.getState().speechText).toBe("");

    // Saying the wake word wakes him up!
    await useRobotStore.getState().handleHeardSpeech("Hey Lil Timmy");
    expect(useRobotStore.getState().isStandby).toBe(false);
    expect(useRobotStore.getState().speechText.length).toBeGreaterThan(0);
  });

  it("wakes from standby when petted and stays silent on cliff notifications while in standby", () => {
    useRobotStore.getState().enterStandby();

    // No talking during standby
    useRobotStore.getState().reactToCliff("front_left");
    useRobotStore.getState().reactToBump("front", 12);
    expect(useRobotStore.getState().isStandby).toBe(true);
    expect(useRobotStore.getState().speechText).toBe("");

    // Petting wakes Lil Timmy up
    useRobotStore.getState().pet("head");
    expect(useRobotStore.getState().isStandby).toBe(false);
    expect(useRobotStore.getState().expression).toBe("happy");
  });

  it("reacts to simulated front wall bumps in both English and Portuguese", async () => {
    useRobotStore.getState().changeLanguage("en");
    await useRobotStore.getState().runCommand({ action: "sim_bump", arg: "" });
    expect(useRobotStore.getState().expression).toBe("dizzy");
    expect(useRobotStore.getState().speechText.length).toBeGreaterThan(0);

    useRobotStore.getState().changeLanguage("pt");
    await useRobotStore.getState().runCommand({ action: "sim_bump", arg: "" });
    expect(useRobotStore.getState().expression).toBe("dizzy");
    expect(useRobotStore.getState().speechText.length).toBeGreaterThan(0);
  });

  it("always wakes from standby with a happy face even if AI quota was previously exhausted", () => {
    useRobotStore.setState({
      brainState: {
        fallbackReason: "quota",
        cooldownEndsAt: Date.now() + 30_000,
        lastReplySource: "fallback",
      },
      voiceStatus: "📱 Browser — fallback: Gemini TTS HTTP 429",
    });
    useRobotStore.getState().enterStandby();
    expect(useRobotStore.getState().isStandby).toBe(true);
    expect(useRobotStore.getState().brainState.lastReplySource).toBeNull();

    useRobotStore.getState().recordInteraction();
    expect(useRobotStore.getState().isStandby).toBe(false);
    expect(useRobotStore.getState().expression).toBe(DEFAULT_EXPRESSION);
  });

  it("updates screenAlwaysOnMinutes and tracks user interactions for the always-on timer", () => {
    const before = useRobotStore.getState().interactionCount;
    expect(useRobotStore.getState().settings.screenAlwaysOnMinutes).toBe(30);

    useRobotStore.getState().changeScreenAlwaysOn(15);
    expect(useRobotStore.getState().settings.screenAlwaysOnMinutes).toBe(15);
    expect(useRobotStore.getState().interactionCount).toBe(before + 1);

    useRobotStore.getState().changeScreenAlwaysOn("always");
    expect(useRobotStore.getState().settings.screenAlwaysOnMinutes).toBe("always");
    expect(useRobotStore.getState().interactionCount).toBe(before + 2);
  });

  it("always opens Settings on the first tab (hardware) when called without a tab argument", () => {
    expect(useRobotStore.getState().settingsTab).toBe("hardware");

    useRobotStore.getState().openSettings();
    useRobotStore.getState().selectSettingsTab("brain");
    expect(useRobotStore.getState().settingsTab).toBe("brain");

    useRobotStore.getState().closeSettings();
    expect(useRobotStore.getState().drawerOpen).toBe(false);

    // Re-opening Settings via the cog resets to the first tab ("hardware")
    useRobotStore.getState().openSettings();
    expect(useRobotStore.getState().drawerOpen).toBe(true);
    expect(useRobotStore.getState().settingsTab).toBe("hardware");

    useRobotStore.getState().selectSettingsTab("voice");
    expect(useRobotStore.getState().settingsTab).toBe("voice");

    useRobotStore.getState().selectSettingsTab("profile");
    expect(useRobotStore.getState().settingsTab).toBe("profile");
  });

  it("toggles AI Brain off without erasing the API key and routes chat to the offline brain", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    useRobotStore.getState().updateApiKey("fake-gemini-key");
    useRobotStore.getState().toggleAiBrain(false);
    useRobotStore.getState().toggleAiVoice(false);

    expect(useRobotStore.getState().settings.geminiApiKey).toBe("fake-gemini-key");
    expect(useRobotStore.getState().settings.aiBrainEnabled).toBe(false);

    await useRobotStore.getState().submitText("what is 4 + 5");

    expect(fetchMock).not.toHaveBeenCalled();
    expect(useRobotStore.getState().speechText).toContain("9");

    useRobotStore.setState({
      brainState: { fallbackReason: "quota", lastReplySource: null },
    });
    useRobotStore.getState().retryAiBrain();
    expect(useRobotStore.getState().brainState.fallbackReason).toBeNull();
  });

  it("opens Settings directly to a requested tab, syncs offline status, and tests API keys", async () => {
    useRobotStore.getState().openSettings("brain");
    expect(useRobotStore.getState().drawerOpen).toBe(true);
    expect(useRobotStore.getState().settingsTab).toBe("brain");

    useRobotStore.getState().updateApiKey("fake-gemini-key");
    useRobotStore.getState().toggleAiBrain(true);
    useRobotStore.getState().syncNetworkOnline(false);
    expect(useRobotStore.getState().brainState.fallbackReason).toBe("offline");

    useRobotStore.getState().syncNetworkOnline(true);
    expect(useRobotStore.getState().brainState.fallbackReason).toBeNull();

    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValueOnce({ ok: false, status: 401, text: async () => "" })
        .mockResolvedValueOnce({ ok: true, status: 200 })
    );

    await useRobotStore.getState().testAiKey();
    expect(useRobotStore.getState().brainKeyTestStatus).toEqual({
      state: "error",
      reason: "invalid-key",
      cooldownEndsAt: undefined,
    });
    expect(useRobotStore.getState().brainState.fallbackReason).toBe("invalid-key");

    await useRobotStore.getState().testAiKey();
    expect(useRobotStore.getState().brainKeyTestStatus).toEqual({ state: "ok" });
    expect(useRobotStore.getState().brainState.fallbackReason).toBeNull();
  });

  it("tests the Offline Fallback Brain directly in English and Portuguese", () => {
    useRobotStore.getState().testOfflineBrain();
    expect(useRobotStore.getState().expression).toBe("excited");
    expect(useRobotStore.getState().speechText.length).toBeGreaterThan(0);

    useRobotStore.setState((s) => ({
      settings: { ...s.settings, language: "pt" },
    }));
    useRobotStore.getState().testOfflineBrain();
    expect(useRobotStore.getState().expression).toBe("excited");
    expect(useRobotStore.getState().speechText.length).toBeGreaterThan(0);
  });

  it("toggles the camera on and off cleanly and fails gracefully when unavailable", async () => {
    const stopTrack = vi.fn();
    const fakeStream = { getTracks: () => [{ stop: stopTrack }] } as unknown as MediaStream;
    const fakeVideo = {
      srcObject: null as MediaStream | null,
      play: vi.fn().mockResolvedValue(undefined),
    } as unknown as HTMLVideoElement;

    vi.stubGlobal("navigator", {
      mediaDevices: {
        getUserMedia: vi.fn().mockResolvedValue(fakeStream),
      },
    });

    useRobotStore.getState().attachVideo(fakeVideo);
    expect(useRobotStore.getState().cameraActive).toBe(false);

    await useRobotStore.getState().toggleCamera();
    expect(useRobotStore.getState().cameraActive).toBe(true);
    expect(fakeVideo.srcObject).toBe(fakeStream);

    await useRobotStore.getState().toggleCamera();
    expect(useRobotStore.getState().cameraActive).toBe(false);
    expect(stopTrack).toHaveBeenCalledTimes(1);
    expect(fakeVideo.srcObject).toBeNull();

    // Missing camera API fails gracefully without throwing
    vi.stubGlobal("navigator", {});
    await useRobotStore.getState().toggleCamera();
    expect(useRobotStore.getState().cameraActive).toBe(false);
    expect(useRobotStore.getState().speechText).toContain("camera");

    useRobotStore.getState().attachVideo(null);
  });

  it("runs personal assistant commands (time, date, weather, timer, coin, dice) and saves homeCity", async () => {
    vi.useFakeTimers();

    await useRobotStore.getState().runCommand({ action: "lang", arg: "en" });
    useRobotStore.getState().updateHomeCity("  London  ");
    expect(useRobotStore.getState().settings.homeCity).toBe("London");

    // Time & Date
    await useRobotStore.getState().submitText("what time is it?");
    expect(useRobotStore.getState().speechText).toMatch(/\d{2}:\d{2}/);

    await useRobotStore.getState().submitText("what day is it?");
    expect(useRobotStore.getState().speechText).toContain("Today is");

    // Coin flip & Dice roll
    await useRobotStore.getState().submitText("flip a coin");
    expect(useRobotStore.getState().speechText).toMatch(/Heads|Tails/);

    await useRobotStore.getState().submitText("roll a d20");
    expect(useRobotStore.getState().speechText).toContain("d20");

    // Live weather using saved homeCity
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (url.includes("geocoding-api.open-meteo.com")) {
          return {
            ok: true,
            json: async () => ({
              results: [{ name: "London", latitude: 51.5074, longitude: -0.1278 }],
            }),
          };
        }
        return {
          ok: true,
          json: async () => ({
            current: { temperature_2m: 20, weather_code: 0, wind_speed_10m: 10 },
          }),
        };
      })
    );
    await useRobotStore.getState().submitText("what's the weather?");
    expect(useRobotStore.getState().speechText).toContain("London");
    expect(useRobotStore.getState().speechText).toContain("20°C");
    expect(useRobotStore.getState().expression).toBe("cool");

    // Timer lifecycle: set -> status -> finishes with party mood
    await useRobotStore.getState().submitText("set a timer for 10 seconds");
    expect(useRobotStore.getState().speechText).toContain("10 seconds");

    await useRobotStore.getState().submitText("how much time left");
    expect(useRobotStore.getState().speechText).toContain("left");

    vi.advanceTimersByTime(10_000);
    expect(useRobotStore.getState().expression).toBe("party");
    expect(useRobotStore.getState().speechText).toContain("Time's up");

    // Cancel when no timer is active
    await useRobotStore.getState().submitText("cancel timer");
    expect(useRobotStore.getState().speechText).toContain("no timer");

    // Reset homeCity so other tests stay clean
    useRobotStore.getState().updateHomeCity("");
  });

  it("cancels the currently playing voice immediately when sliding AI or browser pitch (EN + PT-BR)", async () => {
    vi.useFakeTimers();

    class FakeUtterance {
      text: string;
      lang = "";
      pitch = 1;
      rate = 1;
      volume = 1;
      onstart?: () => void;
      onend?: () => void;
      onerror?: () => void;
      constructor(text: string) {
        this.text = text;
      }
    }

    const cancelMock = vi.fn();
    const spoken: FakeUtterance[] = [];
    vi.stubGlobal("SpeechSynthesisUtterance", FakeUtterance);
    vi.stubGlobal("window", {
      setTimeout: globalThis.setTimeout.bind(globalThis),
      clearTimeout: globalThis.clearTimeout.bind(globalThis),
      speechSynthesis: {
        getVoices: () => [],
        cancel: cancelMock,
        speak: (utter: FakeUtterance) => {
          spoken.push(utter);
          utter.onstart?.();
        },
        addEventListener: () => {},
      },
    });

    useRobotStore.getState().updateApiKey("");
    await useRobotStore.getState().runCommand({ action: "lang", arg: "en" });
    spoken.length = 0;

    // Start a pitch preview and let it begin speaking
    useRobotStore.getState().changeBrowserPitchBoost(1.1);
    vi.advanceTimersByTime(450);
    expect(spoken).toHaveLength(1);
    expect(useRobotStore.getState().isSpeaking).toBe(true);

    // Immediately sliding the pitch again must cancel the previous voice right away (before 450ms debounce)
    cancelMock.mockClear();
    useRobotStore.getState().changeBrowserPitchBoost(1.25);
    expect(cancelMock).toHaveBeenCalledTimes(1);
    expect(useRobotStore.getState().isSpeaking).toBe(false);

    // Sliding the AI pitch slider before the browser preview fires must cancel the pending browser preview
    cancelMock.mockClear();
    await useRobotStore.getState().runCommand({ action: "lang", arg: "pt" });
    spoken.length = 0;
    useRobotStore.getState().changeBrowserPitchBoost(1.3);
    useRobotStore.getState().changePitchBoost(1.15);
    vi.advanceTimersByTime(450);

    // Only the latest slider preview fires — never both overlapping
    expect(spoken).toHaveLength(1);
    expect(spoken[0].lang).toBe("pt-BR");
  });
});
