// Web Audio DSP & playback engine for Gemini AI voices:
// decodes PCM16, stretches audio via WSOLA (so cartoon pitch shifts keep normal speed),
// and applies fun character effects (robot comb filter, alien wobble, giant echo).

import type { AiVoiceTuning, RawAudio, VoiceAudioFx } from "../../types.ts";

export function parseSampleRateFromMime(mimeType: string): number {
  const match = /rate=(\d+)/i.exec(mimeType || "");
  const parsed = match ? Number(match[1]) : 24000;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 24000;
}

export function decodePcm16ToFloat32(bytes: Uint8Array): Float32Array {
  const sampleCount = Math.floor(bytes.byteLength / 2);
  const out = new Float32Array(sampleCount);
  const view = new DataView(bytes.buffer, bytes.byteOffset, sampleCount * 2);
  for (let i = 0; i < sampleCount; i++) {
    out[i] = view.getInt16(i * 2, true) / 32768;
  }
  return out;
}

export function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) {
    out[i] = bin.charCodeAt(i);
  }
  return out;
}

export function wsolaTimeStretch(
  input: Float32Array,
  stretchFactor: number,
  sampleRate = 24000
): Float32Array {
  if (
    !Number.isFinite(stretchFactor) ||
    Math.abs(stretchFactor - 1.0) < 0.02 ||
    input.length < 1024
  ) {
    return input;
  }

  const factor = Math.min(2.5, Math.max(0.45, stretchFactor));
  const winLen = Math.max(256, Math.round((sampleRate * 0.03) / 2) * 2);
  if (input.length <= winLen) return input;

  const hopOut = winLen / 2;
  const maxSearch = Math.round(sampleRate * 0.008);
  const maxInStart = input.length - winLen;

  const hann = new Float32Array(winLen);
  for (let i = 0; i < winLen; i++) {
    hann[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / winLen));
  }

  const outLen = Math.max(winLen, Math.round(input.length * factor));
  const output = new Float32Array(outLen);
  const norm = new Float32Array(outLen);

  let prevBestIn = 0;

  for (let outPos = 0; outPos < outLen; outPos += hopOut) {
    let bestIn = 0;
    if (outPos > 0) {
      const targetIn = Math.min(maxInStart, Math.max(0, Math.round(outPos / factor)));
      const refStart = prevBestIn + hopOut;

      if (refStart + hopOut <= input.length) {
        const searchStart = Math.max(0, targetIn - maxSearch);
        const searchEnd = Math.min(maxInStart, targetIn + maxSearch);
        let refEnergy = 0;
        for (let i = 0; i < hopOut; i += 2) {
          const r = input[refStart + i];
          refEnergy += r * r;
        }

        let bestScore = -Infinity;
        bestIn = targetIn;
        for (let cand = searchStart; cand <= searchEnd; cand += 2) {
          let dot = 0;
          let candEnergy = 0;
          for (let i = 0; i < hopOut; i += 2) {
            const r = input[refStart + i];
            const c = input[cand + i];
            dot += r * c;
            candEnergy += c * c;
          }
          const score = dot / (Math.sqrt(refEnergy * candEnergy) + 1e-8);
          if (score > bestScore) {
            bestScore = score;
            bestIn = cand;
          }
        }
      } else {
        bestIn = targetIn;
      }
    }

    const limit = Math.min(winLen, outLen - outPos);
    for (let i = 0; i < limit; i++) {
      const w = hann[i];
      output[outPos + i] += input[bestIn + i] * w;
      norm[outPos + i] += w;
    }
    prevBestIn = bestIn;
  }

  for (let i = 0; i < outLen; i++) {
    if (norm[i] > 1e-4) {
      output[i] /= norm[i];
    }
  }

  return output;
}

export class AiAudioPlayer {
  private audioCtx: AudioContext | null = null;
  private activeSource: AudioBufferSourceNode | null = null;
  private activePlaybackDone: (() => void) | null = null;
  private activeOscillators: OscillatorNode[] = [];

  get isPlaying(): boolean {
    return this.activeSource !== null;
  }

  ensureAudioContext(): AudioContext | null {
    if (this.audioCtx) return this.audioCtx;
    if (typeof window === "undefined") return null;
    const win = window as Window &
      typeof globalThis & {
        webkitAudioContext?: typeof AudioContext;
      };
    const Ctor = win.AudioContext ?? win.webkitAudioContext;
    if (!Ctor) return null;
    this.audioCtx = new Ctor();
    return this.audioCtx;
  }

  warmUp(): void {
    const ctx = this.ensureAudioContext();
    if (ctx && ctx.state === "suspended") {
      void ctx.resume().catch(() => {});
    }
  }

  stop(): void {
    // Stop the active Web Audio source BEFORE resolving activePlaybackDone,
    // because activePlaybackDone clears activeSource to null.
    this._stopOscillators();
    if (this.activeSource) {
      const src = this.activeSource;
      this.activeSource = null;
      src.onended = null;
      try {
        src.stop();
      } catch {
        // Ignore if source already stopped.
      }
      try {
        src.disconnect();
      } catch {
        // Ignore disconnect errors.
      }
    }

    if (this.activePlaybackDone) {
      const done = this.activePlaybackDone;
      this.activePlaybackDone = null;
      done();
    }
  }

  async play(
    rawAudio: RawAudio,
    tuning: AiVoiceTuning,
    pitchBoost: number,
    isCancelled: () => boolean,
    onStarted?: (effectivePitch: number) => void
  ): Promise<void> {
    const ctx = this.ensureAudioContext();
    if (!ctx) throw new Error("Web Audio unavailable");
    if (ctx.state === "suspended") {
      await ctx.resume();
    }
    if (isCancelled()) return;

    const boost = typeof pitchBoost === "number" && Number.isFinite(pitchBoost) ? pitchBoost : 1.0;
    const fx = tuning.audioFx;
    const basePitch = fx?.pitchShift ?? fx?.playbackRate ?? 1.0;
    const effectivePitch = Math.min(2.0, Math.max(0.55, basePitch * boost));
    const effectiveSpeed = Math.min(
      1.6,
      Math.max(0.6, fx?.speed ?? (fx?.pitchShift ? 1.0 : effectivePitch))
    );
    const stretchFactor = effectivePitch / effectiveSpeed;
    const stretched = wsolaTimeStretch(rawAudio.samples, stretchFactor, rawAudio.sampleRate);
    const audioBuffer = ctx.createBuffer(1, stretched.length, rawAudio.sampleRate);
    audioBuffer.getChannelData(0).set(stretched);

    // Ensure any previous Web Audio source is stopped before starting a new one.
    this.stop();

    const source = ctx.createBufferSource();
    source.buffer = audioBuffer;
    const gain = ctx.createGain();
    gain.gain.value = tuning.volume ?? 1.0;
    this._connectWithFx(ctx, source, gain, fx, effectivePitch);

    this.activeSource = source;
    onStarted?.(effectivePitch);

    await new Promise<void>((resolve) => {
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        if (this.activePlaybackDone === finish) {
          this.activePlaybackDone = null;
        }
        if (this.activeSource === source) {
          this.activeSource = null;
          this._stopOscillators();
        }
        resolve();
      };
      this.activePlaybackDone = finish;
      source.onended = finish;
      source.start(0);
    });
  }

  private _stopOscillators(): void {
    for (const osc of this.activeOscillators) {
      try {
        osc.stop();
      } catch {
        // Ignore if oscillator already stopped.
      }
      try {
        osc.disconnect();
      } catch {
        // Ignore disconnect errors.
      }
    }
    this.activeOscillators = [];
  }

  private _connectWithFx(
    ctx: AudioContext,
    source: AudioBufferSourceNode,
    masterGain: GainNode,
    audioFx: VoiceAudioFx | undefined,
    effectiveRate: number
  ): void {
    if (source.playbackRate) {
      source.playbackRate.value = effectiveRate;
    }

    let stageOut: AudioNode = source;
    if (audioFx?.kidBright !== false && typeof ctx.createBiquadFilter === "function") {
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 160;

      const bright = ctx.createBiquadFilter();
      bright.type = "peaking";
      bright.frequency.value = 3200;
      bright.Q.value = 1.0;
      bright.gain.value = 3.5;

      stageOut.connect(hp);
      hp.connect(bright);
      stageOut = bright;
    }

    if (audioFx?.warmBass && typeof ctx.createBiquadFilter === "function") {
      const bass = ctx.createBiquadFilter();
      bass.type = "lowshelf";
      bass.frequency.value = 220;
      bass.gain.value = 4.5;

      const warmLp = ctx.createBiquadFilter();
      warmLp.type = "lowpass";
      warmLp.frequency.value = 3400;

      stageOut.connect(bass);
      bass.connect(warmLp);
      stageOut = warmLp;
    }

    if (
      audioFx?.metallic &&
      typeof ctx.createBiquadFilter === "function" &&
      typeof ctx.createDelay === "function"
    ) {
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 1400;
      filter.Q.value = 1.1;

      const dryGain = ctx.createGain();
      dryGain.gain.value = 0.55;

      const combDelay = ctx.createDelay(0.1);
      combDelay.delayTime.value = 0.018;
      const combFeedback = ctx.createGain();
      combFeedback.gain.value = 0.38;
      const combWet = ctx.createGain();
      combWet.gain.value = 0.65;

      stageOut.connect(dryGain);
      dryGain.connect(masterGain);

      stageOut.connect(filter);
      filter.connect(combDelay);
      combDelay.connect(combFeedback);
      combFeedback.connect(combDelay);
      combDelay.connect(combWet);
      combWet.connect(masterGain);

      masterGain.connect(ctx.destination);
      return;
    }

    if (
      audioFx?.alienWobble &&
      typeof ctx.createBiquadFilter === "function" &&
      typeof ctx.createOscillator === "function"
    ) {
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 1100;
      filter.Q.value = 2.0;

      const lfo = ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.value = 6;

      const lfoDepth = ctx.createGain();
      lfoDepth.gain.value = 420;
      lfo.connect(lfoDepth);
      lfoDepth.connect(filter.frequency);
      lfo.start();
      this.activeOscillators.push(lfo);

      const dryGain = ctx.createGain();
      dryGain.gain.value = 0.45;
      const wetGain = ctx.createGain();
      wetGain.gain.value = 0.75;

      stageOut.connect(dryGain);
      dryGain.connect(masterGain);

      stageOut.connect(filter);
      filter.connect(wetGain);
      wetGain.connect(masterGain);

      masterGain.connect(ctx.destination);
      return;
    }

    stageOut.connect(masterGain);

    if (audioFx?.echoDelaySec && typeof ctx.createDelay === "function") {
      const delay = ctx.createDelay(1.0);
      delay.delayTime.value = audioFx.echoDelaySec;

      const wetGain = ctx.createGain();
      wetGain.gain.value = audioFx.echoWet ?? 0.3;

      if (audioFx.echoFeedback && audioFx.echoFeedback > 0) {
        const feedback = ctx.createGain();
        feedback.gain.value = audioFx.echoFeedback;
        delay.connect(feedback);
        feedback.connect(delay);
      }

      stageOut.connect(delay);
      delay.connect(wetGain);
      wetGain.connect(masterGain);
    }

    masterGain.connect(ctx.destination);
  }
}
