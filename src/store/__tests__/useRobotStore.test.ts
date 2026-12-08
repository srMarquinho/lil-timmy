import { afterEach, describe, expect, it, vi } from "vitest";
import {
  DEFAULT_EXPRESSION,
  EXPRESSION_RESET_DELAY_MS,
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
    speechText: "",
    voiceStatus: "",
    brainQuotaExhausted: false,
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
  it("opens and closes the settings drawer", () => {
    expect(useRobotStore.getState().drawerOpen).toBe(false);
    useRobotStore.getState().openSettings();
    expect(useRobotStore.getState().drawerOpen).toBe(true);
    useRobotStore.getState().closeSettings();
    expect(useRobotStore.getState().drawerOpen).toBe(false);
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
    expect(useRobotStore.getState().settings.ownerName).toBe("Buddy");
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

  it("returns to sleepy instead of happy after an action when AI quota is exhausted", async () => {
    vi.useFakeTimers();

    expect(
      getRestingExpression({ brainQuotaExhausted: false, voiceStatus: "" })
    ).toBe(DEFAULT_EXPRESSION);
    expect(
      getRestingExpression({ brainQuotaExhausted: true, voiceStatus: "" })
    ).toBe("sleepy");
    expect(
      getRestingExpression({
        brainQuotaExhausted: false,
        voiceStatus: "📱 Browser (Karen) — fallback: Gemini TTS HTTP 429",
      })
    ).toBe("sleepy");
    expect(
      getRestingExpression({
        brainQuotaExhausted: false,
        voiceStatus: "",
        voiceState: {
          activeEngine: "browser",
          source: "browser-fallback",
          voiceLabel: "Karen",
          fallbackReason: "quota",
          statusText: "",
        },
      })
    ).toBe("sleepy");

    // Simulate Gemini Brain returning HTTP 429 while talking about the ocean
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false, status: 429 }));
    useRobotStore.getState().updateApiKey("test-key-429");
    useRobotStore.getState().toggleAiVoice(false);

    await useRobotStore.getState().submitText("tell me about the ocean");
    // Keeps the topic face right after the action
    expect(useRobotStore.getState().brainQuotaExhausted).toBe(true);
    expect(useRobotStore.getState().expression).toBe("mermaid");

    // After the delay, drifts to sleepy because AI quota is exhausted and clears the caption
    vi.advanceTimersByTime(EXPRESSION_RESET_DELAY_MS);
    expect(useRobotStore.getState().expression).toBe("sleepy");
    expect(useRobotStore.getState().speechText).toBe("");

    // A quick pet wakes the face up to happy/love, then drifts back to sleepy
    useRobotStore.getState().pet("head");
    expect(useRobotStore.getState().expression).toBe("happy");
    vi.advanceTimersByTime(EXPRESSION_RESET_DELAY_MS);
    expect(useRobotStore.getState().expression).toBe("sleepy");

    // Entering a fresh API key clears the exhausted flag and wakes back to happy
    useRobotStore.getState().updateApiKey("fresh-key");
    expect(useRobotStore.getState().brainQuotaExhausted).toBe(false);
    vi.advanceTimersByTime(EXPRESSION_RESET_DELAY_MS);
    expect(useRobotStore.getState().expression).toBe(DEFAULT_EXPRESSION);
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
      contents: Array<{ parts: Array<{ text: string }> }>;
      generationConfig: {
        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: string } } };
      };
    };
    expect(ttsBody.generationConfig.speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName).toBe(
      "Umbriel"
    );
    expect(ttsBody.contents[0].parts[0].text).toContain(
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
});
