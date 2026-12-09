// Pure touch/pointer gesture detector for Lil Timmy's face!
// Tells the difference between:
// - A gentle stroke / swipe (happy & lovely!)
// - A quick double-tap (playfully annoyed!)
// - A single tap on forehead or cheeks

import type { TouchSpot } from "../types.ts";

export interface GestureCallbacks {
  onPet: (spot: TouchSpot) => void;
  onStrokeParticle?: (x: number, y: number) => void;
  onDoubleTapVisual?: (x: number, y: number) => void;
}

export interface GestureOptions {
  strokeDistancePx?: number;
  maxTapMovePx?: number;
  doubleTapWindowMs?: number;
  strokeCooldownMs?: number;
  particleStepPx?: number;
}

interface ActivePointer {
  id: number;
  lastX: number;
  lastY: number;
  travel: number;
  lastParticleX: number;
  lastParticleY: number;
  lastTriggerTravel: number;
  stroked: boolean;
}

export class TouchGestureDetector {
  private callbacks: GestureCallbacks;
  private strokeDistancePx: number;
  private maxTapMovePx: number;
  private doubleTapWindowMs: number;
  private strokeCooldownMs: number;
  private particleStepPx: number;

  private activePointer: ActivePointer | null = null;
  private pendingTapTimer: ReturnType<typeof setTimeout> | null = null;
  private lastTapTime = 0;
  private lastStrokeTriggerAt = -Infinity;
  private recentPets: number[] = [];

  constructor(callbacks: GestureCallbacks, options: GestureOptions = {}) {
    this.callbacks = callbacks;
    this.strokeDistancePx = options.strokeDistancePx ?? 55;
    this.maxTapMovePx = options.maxTapMovePx ?? 25;
    this.doubleTapWindowMs = options.doubleTapWindowMs ?? 360;
    this.strokeCooldownMs = options.strokeCooldownMs ?? 2800;
    this.particleStepPx = options.particleStepPx ?? 24;
  }

  private clearPendingTap(): void {
    if (this.pendingTapTimer !== null) {
      clearTimeout(this.pendingTapTimer);
      this.pendingTapTimer = null;
    }
  }

  pointerDown(pointerId: number, x: number, y: number, _now = performance.now()): void {
    this.activePointer = {
      id: pointerId,
      lastX: x,
      lastY: y,
      travel: 0,
      lastParticleX: x,
      lastParticleY: y,
      lastTriggerTravel: 0,
      stroked: false,
    };
  }

  pointerMove(pointerId: number, x: number, y: number, now = performance.now()): void {
    const ptr = this.activePointer;
    if (!ptr || ptr.id !== pointerId) return;

    const step = Math.hypot(x - ptr.lastX, y - ptr.lastY);
    ptr.travel += step;
    ptr.lastX = x;
    ptr.lastY = y;

    if (ptr.travel < this.strokeDistancePx) return;

    const firstStroke = !ptr.stroked;
    if (firstStroke) {
      ptr.stroked = true;
      this.clearPendingTap();
      this.lastTapTime = 0;
    }

    const particleDist = Math.hypot(x - ptr.lastParticleX, y - ptr.lastParticleY);
    if (firstStroke || particleDist >= this.particleStepPx) {
      ptr.lastParticleX = x;
      ptr.lastParticleY = y;
      this.callbacks.onStrokeParticle?.(x, y);
    }

    const movedSinceTrigger = ptr.travel - ptr.lastTriggerTravel;
    if (
      (firstStroke || movedSinceTrigger >= this.strokeDistancePx) &&
      now - this.lastStrokeTriggerAt >= this.strokeCooldownMs
    ) {
      this.lastStrokeTriggerAt = now;
      ptr.lastTriggerTravel = ptr.travel;
      this.callbacks.onPet("stroke");
    }
  }

  pointerUp(
    pointerId: number,
    x: number,
    y: number,
    width: number,
    height: number,
    now = performance.now()
  ): void {
    const ptr = this.activePointer;
    if (!ptr || ptr.id !== pointerId) return;

    ptr.travel += Math.hypot(x - ptr.lastX, y - ptr.lastY);
    const wasStroked = ptr.stroked;
    const totalTravel = ptr.travel;
    this.activePointer = null;

    if (wasStroked || totalTravel > this.maxTapMovePx) return;

    // Quick second tap within the window triggers the annoyed reaction!
    if (this.pendingTapTimer !== null && now - this.lastTapTime <= this.doubleTapWindowMs) {
      this.clearPendingTap();
      this.lastTapTime = 0;
      this.recentPets = [];
      this.callbacks.onDoubleTapVisual?.(x, y);
      this.callbacks.onPet("double_tap");
      return;
    }

    let spot: TouchSpot = "head";
    if (y > height * 0.42) {
      spot = x < width * 0.5 ? "left_cheek" : "right_cheek";
    }

    this.lastTapTime = now;
    this.clearPendingTap();
    this.pendingTapTimer = setTimeout(() => {
      this.pendingTapTimer = null;
      this.recentPets = this.recentPets.filter((t) => now - t < 5000);
      this.recentPets.push(now);
      if (this.recentPets.length >= 3) {
        this.recentPets = [];
        this.callbacks.onPet("love_overload");
      } else {
        this.callbacks.onPet(spot);
      }
    }, this.doubleTapWindowMs);
  }

  pointerCancel(pointerId: number): void {
    if (this.activePointer?.id === pointerId) {
      this.activePointer = null;
    }
  }

  dispose(): void {
    this.clearPendingTap();
    this.activePointer = null;
  }
}
