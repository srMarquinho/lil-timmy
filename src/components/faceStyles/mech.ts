// Mech Ninja: sharp cyber-hero eyes, headband plate, and equalizer mouth

import type { Expression } from "../../types.ts";
import {
  DARK_PUPIL,
  HEART_PINK,
  WHITE,
  drawHeart,
  getGeometry,
  roundRectPath,
  type FaceRenderState,
} from "../faceDrawing.ts";
import { drawMoodBadges } from "./moodBadges.ts";

const MECH_INNER_SLOPE_RATIO: Partial<Record<Expression, number>> = {
  annoyed: 0.36,
  sad: -0.25,
};

const MECH_HEIGHT_SCALE: Partial<Record<Expression, number>> = {
  annoyed: 0.65,
  excited: 1.18,
  surprised: 1.18,
};

export function drawMech(ctx: CanvasRenderingContext2D, s: FaceRenderState): void {
  const { cx, cy, minDim, eyeOffsetX, eyeW, eyeH } = getGeometry(s.width, s.height);
  const ew = eyeW * 1.12;
  const eh = eyeH * 0.78;
  const speaking = s.isSpeaking || s.expression === "talking";
  const dx = Math.sin(s.t * 1.0) * (ew * 0.07);

  // Subtle ninja headband forehead plate accent
  ctx.save();
  ctx.strokeStyle = s.eyeColor;
  ctx.globalAlpha = 0.35;
  ctx.lineWidth = Math.max(2.5, minDim * 0.012);
  ctx.beginPath();
  ctx.moveTo(cx - eyeOffsetX * 1.35, cy - eh * 1.25);
  ctx.lineTo(cx + eyeOffsetX * 1.35, cy - eh * 1.25);
  ctx.stroke();
  roundRectPath(ctx, cx - ew * 0.55, cy - eh * 1.46, ew * 1.1, eh * 0.32, eh * 0.1);
  ctx.stroke();
  ctx.restore();

  for (const side of [-1, 1] as const) {
    const ex = cx + side * eyeOffsetX;
    if (s.expression === "love") {
      drawHeart(ctx, ex, cy, ew * 0.56, HEART_PINK);
      continue;
    }
    if (s.blinking || s.expression === "sleepy") {
      ctx.strokeStyle = s.eyeColor;
      ctx.lineWidth = Math.max(5, ew * 0.08);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(ex - ew * 0.46, cy);
      ctx.lineTo(ex + ew * 0.46, cy);
      ctx.stroke();
      continue;
    }
    if (s.expression === "happy") {
      ctx.strokeStyle = s.eyeColor;
      ctx.lineWidth = Math.max(5.5, ew * 0.095);
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(ex - ew * 0.44, cy + eh * 0.15);
      ctx.lineTo(ex, cy - eh * 0.32);
      ctx.lineTo(ex + ew * 0.44, cy + eh * 0.15);
      ctx.stroke();
      continue;
    }

    const innerSlope = eh * (MECH_INNER_SLOPE_RATIO[s.expression] ?? 0.12);
    const heightScale = MECH_HEIGHT_SCALE[s.expression] ?? 1.0;
    const h2 = (eh * heightScale) / 2;

    ctx.save();
    ctx.shadowColor = s.eyeColor;
    ctx.shadowBlur = Math.max(10, minDim * 0.045);
    ctx.fillStyle = s.eyeColor;
    ctx.beginPath();
    ctx.moveTo(ex - side * ew * 0.48, cy - h2 + innerSlope);
    ctx.lineTo(ex + side * ew * 0.52, cy - h2 - innerSlope * 0.6);
    ctx.lineTo(ex + side * ew * 0.42, cy + h2);
    ctx.lineTo(ex - side * ew * 0.44, cy + h2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    const ir = eh * 0.28;
    ctx.strokeStyle = DARK_PUPIL;
    ctx.lineWidth = Math.max(3, ew * 0.045);
    ctx.beginPath();
    ctx.arc(ex + dx, cy + innerSlope * 0.2, ir, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = WHITE;
    ctx.beginPath();
    ctx.arc(ex + dx, cy + innerSlope * 0.2, ir * 0.35, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mech Mouth
  const my = cy + eh * 1.15;
  const mw = eyeW * 1.05;
  ctx.strokeStyle = s.eyeColor;
  ctx.fillStyle = s.eyeColor;
  ctx.lineWidth = Math.max(4.5, mw * 0.065);
  ctx.lineCap = "round";

  if (speaking) {
    const barW = Math.max(4, mw * 0.08);
    const step = barW * 1.65;
    for (let i = -3; i <= 3; i++) {
      const barH = Math.max(8, eh * (0.1 + Math.abs(Math.sin(s.t * 14 + i * 0.9)) * 0.34));
      roundRectPath(ctx, cx + i * step - barW / 2, my - barH / 2, barW, barH, barW / 2);
      ctx.fill();
    }
  } else if (["happy", "excited", "love"].includes(s.expression)) {
    ctx.beginPath();
    ctx.moveTo(cx - mw * 0.4, my - 4);
    ctx.quadraticCurveTo(cx, my + mw * 0.26, cx + mw * 0.4, my - 6);
    ctx.stroke();
  } else if (s.expression === "annoyed" || s.expression === "sad") {
    ctx.beginPath();
    ctx.moveTo(cx - mw * 0.32, my + 6);
    ctx.lineTo(cx, my - 4);
    ctx.lineTo(cx + mw * 0.32, my + 6);
    ctx.stroke();
  } else if (s.expression === "surprised") {
    ctx.beginPath();
    ctx.arc(cx, my, mw * 0.16, 0, Math.PI * 2);
    ctx.stroke();
  } else if (s.expression === "thinking") {
    ctx.beginPath();
    ctx.moveTo(cx - mw * 0.24, my + 4);
    ctx.lineTo(cx + mw * 0.24, my - 6);
    ctx.stroke();
  } else if (s.expression === "sleepy") {
    ctx.beginPath();
    ctx.moveTo(cx - mw * 0.18, my);
    ctx.lineTo(cx + mw * 0.18, my);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(cx - mw * 0.28, my);
    ctx.quadraticCurveTo(cx + mw * 0.06, my + mw * 0.12, cx + mw * 0.3, my - 4);
    ctx.stroke();
  }

  drawMoodBadges(ctx, s.expression, cx, cy, eyeOffsetX, eyeW, eyeH, s.t);
}
