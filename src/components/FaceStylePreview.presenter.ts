// Presenter for the miniature Face Style snapshot canvas shown on each style card.
// Draws a crisp single-frame preview using the exact same renderer as the full face.

import { useEffect, useRef } from "react";
import type { FaceStyle } from "../types.ts";
import { drawFaceByStyle } from "./faceStyles.ts";

export interface FaceStylePreviewProps {
  style: FaceStyle;
  eyeColor: string;
  bgColor: string;
}

const PREVIEW_WIDTH = 160;
const PREVIEW_HEIGHT = 90;

export function usePresenter({ style, eyeColor, bgColor }: FaceStylePreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(PREVIEW_WIDTH * dpr);
    canvas.height = Math.floor(PREVIEW_HEIGHT * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, PREVIEW_WIDTH, PREVIEW_HEIGHT);

    drawFaceByStyle(ctx, style, {
      width: PREVIEW_WIDTH,
      height: PREVIEW_HEIGHT,
      expression: "happy",
      isSpeaking: false,
      eyeColor,
      bgColor,
      blinking: false,
      t: 0,
    });
  }, [style, eyeColor, bgColor]);

  return {
    canvasRef,
  };
}
