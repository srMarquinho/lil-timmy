// Shared paint box 🎨: colours and little drawing helpers every face style uses.

import type { Expression } from "../types.ts";

export interface FaceRenderState {
  width: number;
  height: number;
  expression: Expression;
  isSpeaking: boolean;
  eyeColor: string;
  bgColor: string;
  blinking: boolean;
  t: number;
}

export interface CozmoGeom {
  cx: number;
  minDim: number;
  eyeOffsetX: number;
  eyeW: number;
  eyeH: number;
}

export const DARK_PUPIL = "#0e1320";
export const WHITE = "#ffffff";
export const HEART_PINK = "#ff69a0";
export const THINK_YELLOW = "#ffdc6e";
export const SURPRISE_CORAL = "#ff7864";
export const ANNOYED_ORANGE = "#ff8c5a";
export const MINT_GREEN = "#5ee6a8";

export function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function drawStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  outerR: number,
  innerR: number,
  points: number,
  rot = 0
): void {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = rot + (i * Math.PI) / points - Math.PI / 2;
    const px = x + Math.cos(angle) * r;
    const py = y + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

export function drawSpiral(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  maxR: number,
  angleOffset: number,
  lineWidth: number,
  steps = 42
): void {
  ctx.lineWidth = lineWidth;
  ctx.lineCap = "round";
  ctx.beginPath();
  const turns = 2.6;
  for (let i = 0; i <= steps; i++) {
    const p = i / steps;
    const r = p * maxR;
    const a = angleOffset + p * turns * Math.PI * 2;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
}

export function drawCheekLightningBolt(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  flipX: 1 | -1 = 1
): void {
  ctx.save();
  ctx.fillStyle = THINK_YELLOW;
  ctx.shadowColor = THINK_YELLOW;
  ctx.shadowBlur = Math.max(6, size * 0.45);
  ctx.beginPath();
  ctx.moveTo(x + flipX * size * 0.25, y - size * 0.95);
  ctx.lineTo(x - flipX * size * 0.55, y + size * 0.08);
  ctx.lineTo(x + flipX * size * 0.05, y + size * 0.08);
  ctx.lineTo(x - flipX * size * 0.25, y + size * 0.95);
  ctx.lineTo(x + flipX * size * 0.55, y - size * 0.08);
  ctx.lineTo(x - flipX * size * 0.05, y - size * 0.08);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawCheekLightningBolts(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  offsetX: number,
  size = 18
): void {
  for (const side of [-1, 1] as const) {
    drawCheekLightningBolt(ctx, cx + side * offsetX, cy, size, side);
  }
}

export function drawSpeakingBars(
  ctx: CanvasRenderingContext2D,
  cx: number,
  baseY: number,
  eyeW: number,
  eyeH: number,
  color: string,
  t: number
): void {
  ctx.save();
  ctx.fillStyle = color;
  ctx.shadowColor = color;
  const barW = Math.max(6, eyeW * 0.1);
  const step = barW * 1.8;
  for (let i = -2; i <= 2; i++) {
    const barH = Math.max(10, eyeH * (0.12 + Math.abs(Math.sin(t * 13 + i * 1.1)) * 0.25));
    roundRectPath(ctx, cx + i * step - barW / 2, baseY - barH / 2, barW, barH, barW / 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawSquircleEyes(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  eyeOffsetX: number,
  eyeW: number,
  eyeH: number,
  color: string,
  blinking: boolean,
  dx = 0,
  dy = 0
): void {
  for (const side of [-1, 1] as const) {
    const ex = cx + side * eyeOffsetX + dx;
    const ey = cy + dy;
    if (blinking) {
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(5, eyeW * 0.11);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(ex - eyeW * 0.48, ey);
      ctx.lineTo(ex + eyeW * 0.48, ey);
      ctx.stroke();
    } else {
      ctx.fillStyle = color;
      roundRectPath(ctx, ex - eyeW / 2, ey - eyeH / 2, eyeW, eyeH, eyeW * 0.34);
      ctx.fill();
    }
  }
}

export function drawHappyArcEyes(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  eyeOffsetX: number,
  eyeW: number,
  eyeH: number,
  color: string
): void {
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(6, eyeW * 0.13);
  ctx.lineCap = "round";
  for (const side of [-1, 1] as const) {
    ctx.beginPath();
    ctx.arc(cx + side * eyeOffsetX, cy + eyeH * 0.22, eyeW * 0.46, 1.15 * Math.PI, 1.85 * Math.PI);
    ctx.stroke();
  }
}

export function drawHeart(
  ctx: CanvasRenderingContext2D,
  hx: number,
  hy: number,
  s: number,
  color: string
): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(hx, hy + s * 0.65);
  ctx.bezierCurveTo(hx - s * 1.2, hy - s * 0.2, hx - s * 0.6, hy - s * 1.0, hx, hy - s * 0.35);
  ctx.bezierCurveTo(hx + s * 0.6, hy - s * 1.0, hx + s * 1.2, hy - s * 0.2, hx, hy + s * 0.65);
  ctx.fill();
}

export function getGeometry(width: number, height: number) {
  const minDim = Math.min(width, height);
  return {
    cx: width / 2,
    cy: height * 0.44,
    minDim,
    eyeOffsetX: Math.min(width * 0.21, minDim * 0.45),
    eyeW: Math.max(54, minDim * 0.24),
    eyeH: Math.max(66, minDim * 0.3),
  };
}
