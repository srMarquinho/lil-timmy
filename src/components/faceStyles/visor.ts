// Cyber Visor: glossy dark glass visor + sleek glowing eyes + voice wave

import type { Expression } from "../../types.ts";
import {
  HEART_PINK,
  drawCheekLightningBolts,
  drawHeart,
  getGeometry,
  roundRectPath,
  type FaceRenderState,
} from "../faceDrawing.ts";
import { drawMoodBadges } from "./moodBadges.ts";

const VISOR_EYE_HEIGHT_RATIO: Partial<Record<Expression, number>> = {
  annoyed: 0.07,
  sad: 0.085,
  surprised: 0.145,
};

const VISOR_EYE_TILT: Partial<Record<Expression, number>> = {
  annoyed: -0.35,
  sad: 0.35,
};

export function drawVisor(ctx: CanvasRenderingContext2D, s: FaceRenderState): void {
  const { cx, minDim } = getGeometry(s.width, s.height);
  const cy = s.height * 0.5;
  const vw = Math.min(s.width * 0.84, minDim * 1.65);
  const vh = Math.min(s.height * 0.72, minDim * 0.88);
  const vx = cx - vw / 2;
  const vy = cy - vh / 2;
  const speaking = s.isSpeaking || s.expression === "talking";

  ctx.save();
  roundRectPath(ctx, vx, vy, vw, vh, vh * 0.36);
  ctx.fillStyle = "#0b0f19";
  ctx.fill();
  ctx.lineWidth = Math.max(2, minDim * 0.012);
  ctx.save();
  ctx.strokeStyle = s.eyeColor;
  ctx.globalAlpha = 0.38;
  ctx.stroke();
  ctx.restore();
  ctx.clip();

  // Subtle top glass shine
  ctx.save();
  ctx.fillStyle = s.eyeColor;
  ctx.globalAlpha = 0.08;
  ctx.fillRect(vx, vy, vw, vh * 0.26);
  ctx.restore();

  // Faint visor scanlines
  ctx.fillStyle = "rgba(255, 255, 255, 0.025)";
  for (let y = vy; y < vy + vh; y += 5) {
    ctx.fillRect(vx, y, vw, 1);
  }

  const gap = vw * 0.23;
  const eyeY = cy - vh * 0.06;
  const dx = Math.sin(s.t * 1.1) * (vw * 0.02);

  ctx.shadowColor = s.eyeColor;
  ctx.shadowBlur = Math.max(10, minDim * 0.05);

  for (const side of [-1, 1] as const) {
    const ex = cx + side * gap + dx;
    if (s.expression === "love") {
      ctx.shadowColor = HEART_PINK;
      drawHeart(ctx, ex, eyeY, minDim * 0.14, HEART_PINK);
      continue;
    }
    if (s.blinking || s.expression === "sleepy") {
      ctx.strokeStyle = s.eyeColor;
      ctx.lineWidth = Math.max(4, minDim * 0.025);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(ex - minDim * 0.1, eyeY);
      ctx.lineTo(ex + minDim * 0.1, eyeY);
      ctx.stroke();
      continue;
    }
    if (s.expression === "happy" || s.expression === "excited") {
      ctx.strokeStyle = s.eyeColor;
      ctx.lineWidth = Math.max(5, minDim * 0.036);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(ex, eyeY + minDim * 0.07, minDim * 0.11, 1.15 * Math.PI, 1.85 * Math.PI);
      ctx.stroke();
      continue;
    }

    const rw = s.expression === "surprised" ? minDim * 0.13 : minDim * 0.115;
    const rh = minDim * (VISOR_EYE_HEIGHT_RATIO[s.expression] ?? 0.12);
    const tilt = side * (VISOR_EYE_TILT[s.expression] ?? -0.1);

    ctx.fillStyle = s.eyeColor;
    ctx.beginPath();
    ctx.ellipse(ex, eyeY, rw, rh, tilt, 0, Math.PI * 2);
    ctx.fill();
  }

  // Cheek LED lightning bolts
  if (["happy", "excited", "love"].includes(s.expression)) {
    drawCheekLightningBolts(
      ctx,
      cx,
      eyeY + minDim * 0.14,
      gap + minDim * 0.19,
      Math.max(10, minDim * 0.045)
    );
  }

  // Sleek voice waveform or minimal mouth
  const my = cy + vh * 0.22;
  ctx.strokeStyle = s.eyeColor;
  ctx.shadowColor = s.eyeColor;
  ctx.lineWidth = Math.max(3.5, minDim * 0.02);
  ctx.lineCap = "round";

  if (speaking) {
    ctx.beginPath();
    const mw = vw * 0.34;
    for (let i = 0; i <= 24; i++) {
      const p = i / 24;
      const px = cx - mw / 2 + p * mw;
      const env = Math.sin(p * Math.PI);
      const py = my + Math.sin(p * 12 + s.t * 18) * (minDim * 0.065) * env;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
  } else if (["happy", "excited", "love"].includes(s.expression)) {
    ctx.beginPath();
    ctx.arc(cx, my - minDim * 0.05, minDim * 0.1, 0.2 * Math.PI, 0.8 * Math.PI);
    ctx.stroke();
  } else if (s.expression === "annoyed" || s.expression === "sad") {
    ctx.beginPath();
    ctx.arc(cx, my + minDim * 0.07, minDim * 0.085, 1.2 * Math.PI, 1.8 * Math.PI);
    ctx.stroke();
  } else if (s.expression === "surprised") {
    ctx.beginPath();
    ctx.arc(cx, my, minDim * 0.045, 0, Math.PI * 2);
    ctx.stroke();
  } else if (s.expression === "thinking") {
    ctx.beginPath();
    ctx.moveTo(cx - minDim * 0.06, my);
    ctx.lineTo(cx + minDim * 0.06, my - minDim * 0.02);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(cx - minDim * 0.07, my);
    ctx.lineTo(cx + minDim * 0.07, my);
    ctx.stroke();
  }

  ctx.restore();
  drawMoodBadges(ctx, s.expression, cx, eyeY, gap, minDim * 0.22, minDim * 0.26, s.t);
}
