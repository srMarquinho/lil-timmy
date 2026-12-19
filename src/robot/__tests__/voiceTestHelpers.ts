import { vi } from "vitest";

// Base64 for 4 bytes (2 PCM16 samples: 0, +16384 -> ~0.5)
export const FAKE_PCM_BASE64 = btoa(String.fromCharCode(0x00, 0x00, 0x00, 0x40));

export interface MockAudioSource {
  buffer: unknown;
  playbackRate: { value: number };
  onended: (() => void) | null;
  connect: ReturnType<typeof vi.fn>;
  start: ReturnType<typeof vi.fn>;
  stop: ReturnType<typeof vi.fn>;
  disconnect: ReturnType<typeof vi.fn>;
}

export function makeOkAudioResponse(
  data: string = FAKE_PCM_BASE64,
  mimeType: string = "audio/l16",
  sampleRate: number = 24000
) {
  return {
    ok: true,
    json: async () => ({
      steps: [
        {
          type: "model_output",
          content: [{ type: "audio", data, mime_type: mimeType, sample_rate: sampleRate }],
        },
      ],
    }),
  };
}

export class MockUtterance {
  lang = "";
  voice: SpeechSynthesisVoice | null = null;
  pitch = 1;
  rate = 1;
  volume = 1;
  onstart: (() => void) | null = null;
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;
  constructor(public text: string) {}
}

export interface MockAudioContextOptions {
  channelData?: Float32Array;
  wavSamples?: Float32Array;
  onStart?: (src: MockAudioSource) => void;
  onCreateSource?: (src: MockAudioSource) => void;
}

/** Creates a lightweight Web Audio API mock class for Voice unit tests. */
export function createMockAudioContextClass(options: MockAudioContextOptions = {}) {
  return class MockAudioContext {
    state = "running";
    destination = {};
    resume = vi.fn(async () => {});
    createBuffer = vi.fn((_ch: number, len: number, _rate?: number) => ({
      getChannelData: () =>
        options.channelData && len === options.channelData.length
          ? options.channelData
          : new Float32Array(len),
    }));
    createGain = vi.fn(() => ({ gain: { value: 1 }, connect: vi.fn() }));
    createBufferSource = vi.fn(() => {
      const src: MockAudioSource = {
        buffer: null,
        playbackRate: { value: 1 },
        onended: null,
        connect: vi.fn(),
        start: vi.fn(() => {
          options.onStart?.(src);
        }),
        stop: vi.fn(),
        disconnect: vi.fn(),
      };
      options.onCreateSource?.(src);
      return src;
    });
    decodeAudioData = vi.fn(async () => ({
      sampleRate: 24000,
      getChannelData: () => options.wavSamples ?? new Float32Array(0),
    }));
  };
}
