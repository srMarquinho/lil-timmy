import { useEffect, useRef, type PointerEvent } from "react";
import { TouchGestureDetector } from "../robot/gestures.ts";
import { useRobotStore } from "../store/useRobotStore.ts";
import { drawHeart } from "./faceDrawing.ts";
import { drawFaceByStyle } from "./faceStyles.ts";
import { drawStandby } from "./standbyDonuts.ts";

interface Ripple {
  x: number;
  y: number;
  born: number;
  color?: string;
}

interface FloatingHeart {
  x: number;
  y: number;
  born: number;
  size: number;
  driftX: number;
}

export function usePresenter() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ripplesRef = useRef<Ripple[]>([]);
  const heartsRef = useRef<FloatingHeart[]>([]);
  const gestureRef = useRef<TouchGestureDetector | null>(null);

  useEffect(() => {
    if (gestureRef.current === null) {
      gestureRef.current = new TouchGestureDetector({
        onPet: (spot) => useRobotStore.getState().pet(spot),
        onStrokeParticle: (x, y) => {
          heartsRef.current.push({
            x,
            y,
            born: performance.now(),
            size: 8 + Math.random() * 6,
            driftX: (Math.random() - 0.5) * 26,
          });
        },
        onDoubleTapVisual: (x, y) => {
          ripplesRef.current.push({ x, y, born: performance.now(), color: "#ff784f" });
        },
      });
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const startTime = performance.now();
    let standbyStartTime: number | null = null;
    let lastBlink = performance.now();
    let blinkUntil = 0;
    let rafId = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth || window.innerWidth;
      height = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    // Read fresh state directly from the Zustand store on every animation frame
    // so the 60fps canvas loop runs with zero React re-renders!
    const drawFrame = (now: number) => {
      const { expression, isSpeaking, isStandby, settings } = useRobotStore.getState();
      if (now - lastBlink >= settings.blinkIntervalMs) {
        lastBlink = now;
        blinkUntil = now + 150;
      }
      const blinking = now < blinkUntil;
      const t = (now - startTime) / 1000;

      ctx.fillStyle = settings.bgColor;
      ctx.fillRect(0, 0, width, height);

      if (isStandby) {
        if (standbyStartTime === null) {
          standbyStartTime = now;
        }
        drawStandby(ctx, {
          width,
          height,
          eyeColor: settings.eyeColor,
          bgColor: settings.bgColor,
          blinking,
          t: (now - standbyStartTime) / 1000,
        });
      } else {
        standbyStartTime = null;
        drawFaceByStyle(ctx, settings.faceStyle, {
          width,
          height,
          expression,
          isSpeaking,
          eyeColor: settings.eyeColor,
          bgColor: settings.bgColor,
          blinking,
          t,
        });
      }

      // Floating hearts from gentle strokes
      heartsRef.current = heartsRef.current.filter((h) => now - h.born < 900);
      for (const h of heartsRef.current) {
        const p = (now - h.born) / 900;
        ctx.globalAlpha = 1 - p;
        drawHeart(ctx, h.x + h.driftX * p, h.y - p * 54, h.size * (1 - p * 0.25), "#ff69a0");
        ctx.globalAlpha = 1;
      }

      // Petting ripples
      ripplesRef.current = ripplesRef.current.filter((r) => now - r.born < 500);
      for (const r of ripplesRef.current) {
        const p = (now - r.born) / 500;
        ctx.strokeStyle = r.color ?? settings.eyeColor;
        ctx.globalAlpha = 1 - p;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 12 + p * 48, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      rafId = requestAnimationFrame(drawFrame);
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      gestureRef.current?.dispose();
    };
  }, []);

  const getLocalCoords = (ev: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ev.clientX - rect.left,
      y: ev.clientY - rect.top,
      width: rect.width,
      height: rect.height,
    };
  };

  const handlePointerDown = (ev: PointerEvent<HTMLCanvasElement>) => {
    const pt = getLocalCoords(ev);
    if (!pt) return;
    useRobotStore.getState().warmUpAudio();
    ripplesRef.current.push({ x: pt.x, y: pt.y, born: performance.now() });
    try {
      ev.currentTarget.setPointerCapture(ev.pointerId);
    } catch {
      // Synthetic pointer events in tests may not have an active pointer to capture.
    }
    gestureRef.current?.pointerDown(ev.pointerId, pt.x, pt.y);
  };

  const handlePointerMove = (ev: PointerEvent<HTMLCanvasElement>) => {
    const pt = getLocalCoords(ev);
    if (!pt) return;
    gestureRef.current?.pointerMove(ev.pointerId, pt.x, pt.y);
  };

  const handlePointerUp = (ev: PointerEvent<HTMLCanvasElement>) => {
    const pt = getLocalCoords(ev);
    if (!pt) return;
    try {
      ev.currentTarget.releasePointerCapture(ev.pointerId);
    } catch {
      // Ignore if pointer wasn't captured.
    }
    gestureRef.current?.pointerUp(ev.pointerId, pt.x, pt.y, pt.width, pt.height);
  };

  const handlePointerCancel = (ev: PointerEvent<HTMLCanvasElement>) => {
    gestureRef.current?.pointerCancel(ev.pointerId);
  };

  return {
    canvasRef,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    handlePointerCancel,
  };
}
