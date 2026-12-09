// Cartoon Pet: big round eyes, thick floating eyebrows, bold D-grin

import {
  DARK_PUPIL,
  HEART_PINK,
  WHITE,
  drawCheekLightningBolts,
  drawHeart,
  getGeometry,
  type FaceRenderState,
} from "../faceDrawing.ts";
import { drawMoodBadges } from "./moodBadges.ts";

export function drawCartoon(ctx: CanvasRenderingContext2D, s: FaceRenderState): void {
  const { cx, minDim, eyeOffsetX, eyeW, eyeH } = getGeometry(s.width, s.height);
  const bounce = s.expression === "excited" ? Math.sin(s.t * 8) * (minDim * 0.022) : 0;
  const cy = s.height * 0.42 + bounce;
  const r = Math.max(28, minDim * 0.145);
  const speaking = s.isSpeaking || s.expression === "talking";
  const dx = Math.sin(s.t * 1.1) * (r * 0.18);
  const dy = s.expression === "thinking" ? -r * 0.22 : Math.cos(s.t * 0.8) * (r * 0.1);

  for (const side of [-1, 1] as const) {
    const ex = cx + side * eyeOffsetX;
    if (s.expression === "love") {
      drawHeart(ctx, ex, cy, r * 1.1, HEART_PINK);
      continue;
    }
    if (s.blinking || s.expression === "sleepy") {
      ctx.strokeStyle = s.eyeColor;
      ctx.lineWidth = Math.max(5, r * 0.16);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(ex, cy, r * 0.85, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      continue;
    }

    const curR =
      s.expression === "excited" || s.expression === "surprised" ? r * 1.12 : r;

    ctx.fillStyle = s.eyeColor;
    ctx.beginPath();
    ctx.arc(ex, cy, curR, 0, Math.PI * 2);
    ctx.fill();

    const pr = curR * 0.54;
    ctx.fillStyle = DARK_PUPIL;
    ctx.beginPath();
    ctx.arc(ex + dx, cy + dy, pr, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = WHITE;
    ctx.beginPath();
    ctx.arc(ex + dx - pr * 0.35, cy + dy - pr * 0.35, pr * 0.36, 0, Math.PI * 2);
    ctx.fill();

    if (s.expression === "happy") {
      ctx.fillStyle = s.bgColor;
      ctx.beginPath();
      ctx.arc(ex, cy + curR * 0.95, curR * 0.95, 1.1 * Math.PI, 1.9 * Math.PI);
      ctx.fill();
    }

    // Thick floating eyebrows
    ctx.strokeStyle = s.eyeColor;
    ctx.lineWidth = Math.max(4.5, r * 0.14);
    ctx.lineCap = "round";
    ctx.beginPath();
    if (s.expression === "annoyed") {
      ctx.moveTo(ex + side * curR * 0.9, cy - curR * 1.25);
      ctx.lineTo(ex - side * curR * 0.75, cy - curR * 0.75);
    } else if (s.expression === "sad") {
      ctx.moveTo(ex + side * curR * 0.9, cy - curR * 0.75);
      ctx.lineTo(ex - side * curR * 0.75, cy - curR * 1.25);
    } else if (s.expression === "thinking" && side === 1) {
      ctx.arc(ex, cy - curR * 1.28, curR * 0.7, 1.2 * Math.PI, 1.8 * Math.PI);
    } else if (s.expression === "excited" || s.expression === "happy" || s.expression === "surprised") {
      ctx.arc(ex, cy - curR * 1.12, curR * 0.7, 1.2 * Math.PI, 1.8 * Math.PI);
    } else {
      ctx.moveTo(ex - curR * 0.5, cy - curR * 1.22);
      ctx.lineTo(ex + curR * 0.5, cy - curR * 1.22);
    }
    ctx.stroke();
  }

  if (["happy", "excited", "love"].includes(s.expression)) {
    drawCheekLightningBolts(ctx, cx, cy + r * 1.1, eyeOffsetX + r * 0.9, 20);
  }

  const my = cy + r * 1.48;
  ctx.strokeStyle = s.eyeColor;
  ctx.fillStyle = s.eyeColor;
  ctx.lineWidth = Math.max(5, r * 0.16);
  ctx.lineCap = "round";

  if (speaking) {
    const openH = 10 + Math.abs(Math.sin(s.t * 14)) * 24;
    ctx.beginPath();
    ctx.ellipse(cx, my, r * 0.65, openH, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (["happy", "excited", "love"].includes(s.expression)) {
    const mr = s.expression === "excited" ? r * 0.9 : r * 0.75;
    ctx.beginPath();
    ctx.arc(cx, my - mr * 0.25, mr, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
  } else if (s.expression === "annoyed") {
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.7, my);
    ctx.quadraticCurveTo(cx - r * 0.35, my - r * 0.25, cx, my);
    ctx.quadraticCurveTo(cx + r * 0.35, my + r * 0.25, cx + r * 0.7, my);
    ctx.stroke();
  } else if (s.expression === "sad") {
    ctx.beginPath();
    ctx.arc(cx, my + r * 0.48, r * 0.6, 1.15 * Math.PI, 1.85 * Math.PI);
    ctx.stroke();
  } else if (s.expression === "surprised" || s.expression === "sleepy") {
    ctx.beginPath();
    ctx.arc(cx, my, r * (s.expression === "surprised" ? 0.35 : 0.22), 0, Math.PI * 2);
    ctx.stroke();
  } else if (s.expression === "thinking") {
    ctx.beginPath();
    ctx.arc(cx + r * 0.25, my, r * 0.38, 0.1 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(cx, my - r * 0.25, r * 0.62, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  }

  drawMoodBadges(ctx, s.expression, cx, cy, eyeOffsetX, eyeW, eyeH, s.t);
}
