// Private on-device front-camera face enrollment & recognition (saved ONLY in localStorage).
// Zero external CDN dependencies — works 100% offline on the robot brain and laptops!

import type { FaceProfileSummary } from "../types.ts";

const FACES_KEY = "homemade_robot_faces_v1";
const PATCH_SIZE = 24;

interface BrowserFaceDetector {
  detect(source: HTMLVideoElement): Promise<Array<{ boundingBox: DOMRectReadOnly }>>;
}

type FaceDetectorCtor = new (opts: { fastMode: boolean; maxDetectedFaces: number }) => BrowserFaceDetector;

export class Vision {
  private videoEl: HTMLVideoElement | null = null;
  private stream: MediaStream | null = null;
  public active = false;
  public currentPerson: string | null = null;
  private lastGreet = new Map<string, number>();
  private greetCooldownMs = 60_000;
  private detector: BrowserFaceDetector | null = null;
  private workCanvas: HTMLCanvasElement | null = null;
  private profiles: Record<string, number[][]>;

  constructor() {
    if (typeof window !== "undefined" && "FaceDetector" in window) {
      const Ctor = (window as unknown as { FaceDetector: FaceDetectorCtor }).FaceDetector;
      this.detector = new Ctor({ fastMode: true, maxDetectedFaces: 1 });
    }
    if (typeof document !== "undefined") {
      this.workCanvas = document.createElement("canvas");
      this.workCanvas.width = PATCH_SIZE;
      this.workCanvas.height = PATCH_SIZE;
    }
    this.profiles = this._loadProfiles();
  }

  attachVideo(videoEl: HTMLVideoElement | null): void {
    this.videoEl = videoEl;
    if (videoEl && this.stream) {
      videoEl.srcObject = this.stream;
    }
  }

  private _loadProfiles(): Record<string, number[][]> {
    try {
      if (typeof localStorage === "undefined") return {};
      return JSON.parse(localStorage.getItem(FACES_KEY) || "{}") as Record<string, number[][]>;
    } catch {
      return {};
    }
  }

  private _saveProfiles(): void {
    try {
      if (typeof localStorage === "undefined") return;
      localStorage.setItem(FACES_KEY, JSON.stringify(this.profiles));
    } catch {
      // Ignore quota errors
    }
  }

  listProfiles(): FaceProfileSummary[] {
    return Object.entries(this.profiles).map(([name, samples]) => ({
      name,
      count: samples.length,
    }));
  }

  deleteProfile(name: string): void {
    delete this.profiles[name];
    this._saveProfiles();
    if (this.currentPerson === name) this.currentPerson = null;
  }

  async startCamera(): Promise<boolean> {
    if (this.active) return true;
    if (!navigator.mediaDevices?.getUserMedia || !this.videoEl) return false;
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      this.videoEl.srcObject = this.stream;
      await this.videoEl.play();
      this.active = true;
      return true;
    } catch {
      return false;
    }
  }

  stopCamera(): void {
    if (this.stream) {
      for (const track of this.stream.getTracks()) track.stop();
      this.stream = null;
    }
    if (this.videoEl) this.videoEl.srcObject = null;
    this.active = false;
  }

  private async _extractVector(): Promise<number[] | null> {
    if (!this.active || !this.videoEl || !this.workCanvas) return null;
    const vw = this.videoEl.videoWidth;
    const vh = this.videoEl.videoHeight;
    if (!vw || !vh) return null;

    const side = Math.min(vw, vh) * 0.55;
    let sx = (vw - side) / 2;
    let sy = (vh - side) / 2;
    let sw = side;
    let sh = side;

    if (this.detector) {
      try {
        const faces = await this.detector.detect(this.videoEl);
        if (!faces.length) return null;
        const box = faces[0].boundingBox;
        sx = Math.max(0, box.x);
        sy = Math.max(0, box.y);
        sw = Math.min(vw - sx, box.width);
        sh = Math.min(vh - sy, box.height);
      } catch {
        // Fall back to center crop
      }
    }

    const ctx = this.workCanvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(this.videoEl, sx, sy, sw, sh, 0, 0, PATCH_SIZE, PATCH_SIZE);
    const pixels = ctx.getImageData(0, 0, PATCH_SIZE, PATCH_SIZE).data;

    const gray = new Array<number>(PATCH_SIZE * PATCH_SIZE);
    let mean = 0;
    for (let i = 0; i < gray.length; i++) {
      const p = i * 4;
      const g = 0.299 * pixels[p] + 0.587 * pixels[p + 1] + 0.114 * pixels[p + 2];
      gray[i] = g;
      mean += g;
    }
    mean /= gray.length;

    let normSq = 0;
    for (let i = 0; i < gray.length; i++) {
      gray[i] -= mean;
      normSq += gray[i] * gray[i];
    }
    const norm = Math.sqrt(normSq);
    if (norm < 1e-3) return null;
    return gray.map((v) => Number((v / norm).toFixed(4)));
  }

  async enroll(name: string): Promise<{ ok: true; count: number } | { ok: false; reason: string }> {
    const clean = String(name || "").trim();
    if (!clean) return { ok: false, reason: "empty_name" };
    if (!this.active) {
      const started = await this.startCamera();
      if (!started) return { ok: false, reason: "no_camera" };
    }
    const vec = await this._extractVector();
    if (!vec) return { ok: false, reason: "no_face" };

    if (!this.profiles[clean]) this.profiles[clean] = [];
    this.profiles[clean].push(vec);
    if (this.profiles[clean].length > 8) {
      this.profiles[clean] = this.profiles[clean].slice(-8);
    }
    this._saveProfiles();
    this.currentPerson = clean;
    return { ok: true, count: this.profiles[clean].length };
  }

  async pollGreeting(): Promise<string | null> {
    const names = Object.keys(this.profiles);
    if (!this.active || !names.length) return null;

    const vec = await this._extractVector();
    if (!vec) return null;

    let bestName: string | null = null;
    let bestScore = -1;

    for (const [name, samples] of Object.entries(this.profiles)) {
      for (const sample of samples) {
        let dot = 0;
        for (let i = 0; i < vec.length; i++) dot += vec[i] * sample[i];
        if (dot > bestScore) {
          bestScore = dot;
          bestName = name;
        }
      }
    }

    if (!bestName || bestScore < 0.78) return null;

    this.currentPerson = bestName;
    const now = Date.now();
    const last = this.lastGreet.get(bestName) ?? 0;
    if (now - last >= this.greetCooldownMs) {
      this.lastGreet.set(bestName, now);
      return bestName;
    }
    return null;
  }
}
