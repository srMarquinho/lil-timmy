// Anime Buddy: sparkly big oval eyes, subtle whiskers, and a cute :3 mouth

import type { Expression } from "../../types.ts";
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

const ANIME_EYE_HEIGHT_SCALE: Partial<Record<Expression, number>> = {
  excited: 1.14,
  surprised: 1.14,
  annoyed: 0.78,
  sad: 0.86,
};

export function drawAnime(ctx: CanvasRenderingContext2D, s: FaceRenderState): void {
  const { cx, cy, eyeOffsetX, eyeW, eyeH } = getGeometry(s.width, s.height);
  const speaking = s.isSpeaking || s.expression === "talking";
  const dx = Math.sin(s.t * 1.2) * (eyeW * 0.06);
  const dy = s.expression === "thinking" ? -eyeH * 0.1 : Math.cos(s.t * 0.9) * (eyeH * 0.04);

  for (const side of [-1, 1] as const) {
    const ex = cx + side * eyeOffsetX;
    if (s.expression === "love") {
      drawHeart(ctx, ex, cy, eyeW * 0.62, HEART_PINK);
      continue;
    }
    if (s.blinking || s.expression === "sleepy") {
      ctx.strokeStyle = s.eyeColor;
      ctx.lineWidth = Math.max(4, eyeW * 0.08);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(ex, cy + eyeH * 0.05, eyeW * 0.45, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      continue;
    }
    if (s.expression === "happy") {
      ctx.strokeStyle = s.eyeColor;
      ctx.lineWidth = Math.max(5, eyeW * 0.09);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(ex, cy + eyeH * 0.15, eyeW * 0.46, 1.15 * Math.PI, 1.85 * Math.PI);
      ctx.stroke();
      continue;
    }

    const curH = eyeH * (ANIME_EYE_HEIGHT_SCALE[s.expression] ?? 1);

    ctx.fillStyle = s.eyeColor;
    ctx.beginPath();
    ctx.ellipse(ex, cy, eyeW * 0.52, curH * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = DARK_PUPIL;
    ctx.beginPath();
    ctx.ellipse(ex + dx, cy + dy + curH * 0.04, eyeW * 0.3, curH * 0.32, 0, 0, Math.PI * 2);
    ctx.fill();

    // Double white anime star-sparkles
    ctx.fillStyle = WHITE;
    ctx.beginPath();
    ctx.arc(ex + dx - eyeW * 0.14, cy + dy - curH * 0.16, eyeW * 0.11, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(ex + dx + eyeW * 0.12, cy + dy + curH * 0.16, eyeW * 0.055, 0, Math.PI * 2);
    ctx.fill();

    // Floating brows for annoyed, sad, or thinking
    ctx.strokeStyle = s.eyeColor;
    ctx.lineWidth = Math.max(4, eyeW * 0.075);
    ctx.lineCap = "round";
    if (s.expression === "annoyed") {
      ctx.beginPath();
      ctx.moveTo(ex + side * eyeW * 0.5, cy - curH * 0.62);
      ctx.lineTo(ex - side * eyeW * 0.45, cy - curH * 0.38);
      ctx.stroke();
    } else if (s.expression === "sad") {
      ctx.beginPath();
      ctx.moveTo(ex + side * eyeW * 0.5, cy - curH * 0.4);
      ctx.lineTo(ex - side * eyeW * 0.45, cy - curH * 0.62);
      ctx.stroke();
    } else if (s.expression === "thinking" && side === 1) {
      ctx.beginPath();
      ctx.arc(ex, cy - curH * 0.64, eyeW * 0.38, 1.15 * Math.PI, 1.85 * Math.PI);
      ctx.stroke();
    }
  }

  // Subtle Naruto-inspired cheek whiskers using eyeColor at soft opacity
  ctx.save();
  ctx.strokeStyle = s.eyeColor;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = Math.max(2.5, eyeW * 0.04);
  ctx.lineCap = "round";
  for (const side of [-1, 1] as const) {
    const wx = cx + side * (eyeOffsetX + eyeW * 0.68);
    const wy = cy + eyeH * 0.36;
    for (const row of [-1, 1] as const) {
      ctx.beginPath();
      ctx.moveTo(wx, wy + row * eyeH * 0.09);
      ctx.lineTo(wx + side * eyeW * 0.22, wy + row * eyeH * 0.13);
      ctx.stroke();
    }
  }
  ctx.restore();

  if (["happy", "excited", "love"].includes(s.expression)) {
    drawCheekLightningBolts(ctx, cx, cy + eyeH * 0.48, eyeOffsetX + eyeH * 0.55, 20);
  }

  // Mouth
  const my = cy + eyeH * 0.82;
  const mw = eyeW * 1.1;
  ctx.strokeStyle = s.eyeColor;
  ctx.fillStyle = s.eyeColor;
  ctx.lineWidth = Math.max(4.5, mw * 0.07);
  ctx.lineCap = "round";

  if (speaking) {
    const openH = 10 + Math.abs(Math.sin(s.t * 14)) * 22;
    ctx.beginPath();
    ctx.ellipse(cx, my, mw * 0.28, openH, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (s.expression === "excited") {
    ctx.beginPath();
    ctx.arc(cx, my - mw * 0.06, mw * 0.32, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
  } else if (["happy", "love", "neutral"].includes(s.expression)) {
    const r = mw * 0.15;
    ctx.beginPath();
    ctx.arc(cx - r, my - r * 0.3, r, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + r, my - r * 0.3, r, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
  } else if (s.expression === "annoyed") {
    ctx.beginPath();
    ctx.moveTo(cx - mw * 0.25, my + 4);
    ctx.lineTo(cx, my - 4);
    ctx.lineTo(cx + mw * 0.25, my + 4);
    ctx.stroke();
  } else if (s.expression === "sad") {
    ctx.beginPath();
    ctx.arc(cx, my + mw * 0.28, mw * 0.3, 1.15 * Math.PI, 1.85 * Math.PI);
    ctx.stroke();
  } else if (s.expression === "surprised" || s.expression === "sleepy") {
    ctx.beginPath();
    ctx.arc(cx, my, mw * (s.expression === "surprised" ? 0.16 : 0.1), 0, Math.PI * 2);
    ctx.stroke();
  } else if (s.expression === "thinking") {
    ctx.beginPath();
    ctx.moveTo(cx - mw * 0.2, my + 4);
    ctx.lineTo(cx + mw * 0.2, my - 4);
    ctx.stroke();
  }

  drawMoodBadges(ctx, s.expression, cx, cy, eyeOffsetX, eyeW, eyeH, s.t);
}
