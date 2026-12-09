// Classic: the original rounded-rectangle robot face

import {
  DARK_PUPIL,
  HEART_PINK,
  WHITE,
  drawCheekLightningBolts,
  drawHeart,
  getGeometry,
  roundRectPath,
  type FaceRenderState,
} from "../faceDrawing.ts";
import { drawMoodBadges } from "./moodBadges.ts";

export function drawClassic(ctx: CanvasRenderingContext2D, s: FaceRenderState): void {
  const { cx, cy, eyeOffsetX, eyeW, eyeH } = getGeometry(s.width, s.height);
  const pupilDx = Math.sin(s.t * 1.1) * (eyeW * 0.06);
  const pupilDy =
    s.expression === "thinking"
      ? -eyeH * 0.14
      : Math.cos(s.t * 0.8) * (eyeH * 0.04);

  for (const side of [-1, 1] as const) {
    const ex = cx + side * eyeOffsetX;
    if (s.expression === "love") {
      drawHeart(ctx, ex, cy, eyeW * 0.56, HEART_PINK);
      continue;
    }
    if (s.blinking || s.expression === "sleepy") {
      ctx.strokeStyle = s.eyeColor;
      ctx.lineWidth = Math.max(5, eyeW * 0.08);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(ex, cy, eyeW * 0.44, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
      continue;
    }

    let curH = eyeH;
    let yShift = 0;
    if (s.expression === "surprised" || s.expression === "excited") curH = eyeH * 1.18;
    if (s.expression === "happy") curH = eyeH * 0.88;
    if (s.expression === "sad") yShift = 8;
    if (s.expression === "annoyed") {
      curH = eyeH * 0.72;
      yShift = 4;
    }

    const r = Math.min(28, eyeW * 0.32);
    ctx.fillStyle = s.eyeColor;
    roundRectPath(ctx, ex - eyeW / 2, cy - curH / 2 + yShift, eyeW, curH, r);
    ctx.fill();

    const pr = Math.max(10, eyeW * 0.22);
    const px = ex + pupilDx;
    const py = cy + yShift + pupilDy;
    ctx.fillStyle = DARK_PUPIL;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = WHITE;
    ctx.beginPath();
    ctx.arc(px - pr * 0.35, py - pr * 0.35, pr * 0.34, 0, Math.PI * 2);
    ctx.fill();

    if (s.expression === "happy") {
      ctx.fillStyle = s.bgColor;
      ctx.fillRect(ex - eyeW / 2 - 2, cy + curH * 0.22, eyeW + 4, curH * 0.45);
    }

    if (s.expression === "annoyed") {
      const topY = cy - curH / 2 + yShift;
      const innerX = ex - side * (eyeW * 0.54);
      const outerX = ex + side * (eyeW * 0.54);
      ctx.fillStyle = s.bgColor;
      ctx.beginPath();
      ctx.moveTo(outerX, topY - 4);
      ctx.lineTo(innerX, topY - 4);
      ctx.lineTo(innerX, topY + curH * 0.44);
      ctx.lineTo(outerX, topY + curH * 0.08);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = s.eyeColor;
      ctx.lineWidth = Math.max(5, eyeW * 0.08);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(outerX - side * 2, topY + curH * 0.08);
      ctx.lineTo(innerX + side * 2, topY + curH * 0.44);
      ctx.stroke();
    }

    if (s.expression === "sad") {
      ctx.strokeStyle = s.eyeColor;
      ctx.lineWidth = Math.max(5, eyeW * 0.07);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(ex - eyeW * 0.48, cy - curH * 0.52 + (side === 1 ? 10 : -4));
      ctx.lineTo(ex + eyeW * 0.48, cy - curH * 0.52 + (side === 1 ? -4 : 10));
      ctx.stroke();
    }
  }

  // Mouth
  const my = cy + eyeH * 0.82;
  const mw = eyeW * 1.1;
  ctx.strokeStyle = s.eyeColor;
  ctx.lineWidth = Math.max(5, mw * 0.07);
  ctx.lineCap = "round";

  if (s.isSpeaking || s.expression === "talking") {
    const openH = 10 + Math.abs(Math.sin(s.t * 14)) * 22;
    ctx.beginPath();
    ctx.ellipse(cx, my, mw * 0.42, openH, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (["happy", "love", "excited"].includes(s.expression)) {
    ctx.beginPath();
    ctx.arc(cx, my - mw * 0.16, mw * 0.48, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
  } else if (s.expression === "sad") {
    ctx.beginPath();
    ctx.arc(cx, my + mw * 0.32, mw * 0.4, 1.15 * Math.PI, 1.85 * Math.PI);
    ctx.stroke();
  } else if (s.expression === "surprised") {
    ctx.beginPath();
    ctx.arc(cx, my + 4, mw * 0.2, 0, Math.PI * 2);
    ctx.stroke();
  } else if (s.expression === "sleepy") {
    ctx.beginPath();
    ctx.moveTo(cx - mw * 0.22, my);
    ctx.lineTo(cx + mw * 0.22, my);
    ctx.stroke();
  } else if (s.expression === "thinking") {
    ctx.beginPath();
    ctx.moveTo(cx - mw * 0.25, my + 4);
    ctx.lineTo(cx + mw * 0.25, my - 5);
    ctx.stroke();
  } else if (s.expression === "annoyed") {
    ctx.beginPath();
    ctx.arc(cx, my + mw * 0.36, mw * 0.34, 1.2 * Math.PI, 1.8 * Math.PI);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(cx, my - mw * 0.12, mw * 0.36, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
  }

  if (["happy", "love", "excited"].includes(s.expression)) {
    drawCheekLightningBolts(ctx, cx, cy + eyeH * 0.48, eyeOffsetX + eyeH * 0.55, 20);
  }

  drawMoodBadges(ctx, s.expression, cx, cy, eyeOffsetX, eyeW, eyeH, s.t);
}
