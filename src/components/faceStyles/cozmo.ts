// Cozmo Glow: big glowing OLED eyes with 100 expressive animations!

import type { Expression } from "../../types.ts";
import { drawCozmoExtra } from "./cozmoExtras.ts";
import { drawCozmoCustomEye } from "./cozmo/customEyes.ts";
import { drawCozmoFlourishes } from "./cozmo/flourishes.ts";
import { drawCozmoFullFace, drawCozmoPreEyeAccessories } from "./cozmo/fullFace.ts";
import type { CozmoFrame } from "./cozmo/types.ts";
import {
  DARK_PUPIL,
  HEART_PINK,
  WHITE,
  getGeometry,
  roundRectPath,
  type FaceRenderState,
} from "../faceDrawing.ts";
import { drawMoodBadges } from "./moodBadges.ts";

const COZMO_CY_RATIO: Partial<Record<Expression, number>> = {
  mind_blown: 0.58,
  king: 0.53,
  angel: 0.53,
  devil: 0.53,
  gamer: 0.53,
};

type BounceOffsetFn = (t: number, eyeH: number) => number;
const COZMO_BOUNCE_Y: Partial<Record<Expression, BounceOffsetFn>> = {
  laugh: (t, eyeH) => Math.abs(Math.sin(t * 12)) * -eyeH * 0.1,
  music: (t, eyeH) => Math.abs(Math.sin(t * 6.5)) * -eyeH * 0.08,
  party: (t, eyeH) => Math.abs(Math.sin(t * 6.5)) * -eyeH * 0.08,
  ghost: (t, eyeH) => Math.sin(t * 2.4) * (eyeH * 0.08),
  excited: (t, eyeH) => Math.sin(t * 8) * (eyeH * 0.05),
  sleepy: (t, eyeH) => Math.sin(t * 1.6) * (eyeH * 0.03),
};

type LookOffsetFn = (t: number, eyeSize: number, blastShake: number) => number;
const COZMO_LOOK_DX: Partial<Record<Expression, LookOffsetFn>> = {
  shy: (_t, eyeW) => -eyeW * 0.14,
  skeptical: (_t, eyeW) => eyeW * 0.12,
  gamer: (t, eyeW) => Math.sin(t * 7.5) * (eyeW * 0.16),
  dizzy: (t, eyeW) => Math.cos(t * 5) * (eyeW * 0.06),
  mind_blown: (t, _eyeW, blastShake) => Math.sin(t * 48) * blastShake,
  frozen: (t) => Math.sin(t * 55) * 4,
  scared: (t) => Math.sin(t * 42) * 3.5,
  angry: (t) => Math.sin(t * 36) * 2.5,
};

const COZMO_LOOK_DY: Partial<Record<Expression, LookOffsetFn>> = {
  thinking: (_t, eyeH) => -eyeH * 0.1,
  sad: (_t, eyeH) => eyeH * 0.08,
  shy: (_t, eyeH) => eyeH * 0.08,
  dizzy: (t, eyeH) => Math.sin(t * 5) * (eyeH * 0.05),
  mind_blown: (t, _eyeH, blastShake) => Math.cos(t * 44) * blastShake,
  frozen: (t) => Math.cos(t * 50) * 2,
  scared: (t) => Math.cos(t * 38) * 2.5,
};

const COZMO_PUPIL_RATIO: Partial<Record<Expression, number>> = {
  mind_blown: 0.14,
  ghost: 0.22,
};

function drawStandardEye(f: CozmoFrame, side: -1 | 1, ex: number, ey: number): void {
  const { ctx, s, exp, speaking, minDim, eyeW, eyeH } = f;

  if (s.blinking || exp === "sleepy") {
    ctx.strokeStyle = s.eyeColor;
    ctx.lineWidth = Math.max(5, eyeW * 0.11);
    ctx.lineCap = "round";
    ctx.beginPath();
    if (exp === "sleepy") {
      ctx.arc(ex, ey - eyeH * 0.06, eyeW * 0.48, 0.15 * Math.PI, 0.85 * Math.PI);
    } else {
      ctx.moveTo(ex - eyeW * 0.48, ey);
      ctx.lineTo(ex + eyeW * 0.48, ey);
    }
    ctx.stroke();
    return;
  }

  switch (exp) {
    case "happy":
    case "music":
    case "party":
    case "king":
    case "angel":
    case "hungry":
    case "wink": {
      if (exp !== "wink" || side === 1) {
        ctx.strokeStyle = s.eyeColor;
        ctx.lineWidth = Math.max(6, eyeW * 0.13);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(ex, ey + eyeH * 0.22, eyeW * 0.46, 1.15 * Math.PI, 1.85 * Math.PI);
        ctx.stroke();
        return;
      }
      break;
    }
    default:
      break;
  }

  let curW = eyeW * 1.08;
  let curH = eyeH * 1.05;
  let yOffset = 0;

  switch (exp) {
    case "excited":
    case "lightning": {
      curW = eyeW * 1.16;
      curH = eyeH * 1.18 + Math.sin(s.t * 9) * (eyeH * 0.05);
      break;
    }
    case "puppy": {
      curW = eyeW * 1.24;
      curH = eyeH * 1.26 + Math.sin(s.t * 4) * (eyeH * 0.03);
      break;
    }
    case "surprised":
    case "scared":
    case "mind_blown": {
      curW = eyeW * 1.14;
      curH = eyeH * 1.24;
      break;
    }
    case "thinking": {
      curH = side === -1 ? eyeH * 0.64 : eyeH * 1.1;
      break;
    }
    case "detective": {
      if (side === -1) {
        curH = eyeH * 0.56;
        yOffset = eyeH * 0.06;
      }
      break;
    }
    case "skeptical": {
      if (side === -1) {
        curH = eyeH * 0.56;
        yOffset = eyeH * 0.08;
      } else {
        curH = eyeH * 1.12;
        yOffset = -eyeH * 0.12;
      }
      break;
    }
    case "silly": {
      const alt = Math.sin(s.t * 6) * 0.1;
      if (side === -1) {
        curW = eyeW * (1.22 + alt);
        curH = eyeH * (1.25 + alt);
      } else {
        curW = eyeW * (0.78 - alt);
        curH = eyeH * (0.62 - alt);
        yOffset = eyeH * 0.06;
      }
      break;
    }
    case "shy": {
      curW = eyeW * 0.9;
      curH = eyeH * 0.82;
      yOffset = eyeH * 0.06;
      break;
    }
    default: {
      if (speaking) {
        curH = eyeH * (0.98 + Math.abs(Math.sin(s.t * 10)) * 0.14);
      } else {
        switch (exp) {
          case "annoyed":
          case "devil":
          case "vampire": {
            curH = eyeH * 0.74;
            break;
          }
          case "angry":
          case "ninja": {
            curH = eyeH * 0.64;
            break;
          }
          case "sad":
          case "frozen": {
            curH = eyeH * 0.82;
            break;
          }
          default:
            break;
        }
      }
      break;
    }
  }

  ctx.fillStyle = s.eyeColor;
  roundRectPath(ctx, ex - curW / 2, ey - curH / 2 + yOffset, curW, curH, curW * 0.34);
  ctx.fill();

  // Per-eye overlays (icicles, puppy sparkles, hollow pupils, slanted eyelids)
  switch (exp) {
    case "frozen": {
      ctx.fillStyle = WHITE;
      const baseIcicleY = ey + curH / 2 - 2;
      for (const ix of [-curW * 0.28, 0, curW * 0.28]) {
        const ih = Math.max(12, eyeH * (ix === 0 ? 0.34 : 0.22));
        ctx.beginPath();
        ctx.moveTo(ex + ix - 6, baseIcicleY);
        ctx.lineTo(ex + ix + 6, baseIcicleY);
        ctx.lineTo(ex + ix, baseIcicleY + ih);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }

    case "puppy": {
      const wobble = Math.sin(s.t * 5) * 2;
      ctx.save();
      ctx.shadowBlur = 0;
      ctx.fillStyle = WHITE;
      ctx.beginPath();
      ctx.arc(ex - curW * 0.18 + wobble, ey - curH * 0.18, curW * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(ex + curW * 0.2 - wobble, ey + curH * 0.18, curW * 0.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;
    }

    case "scared":
    case "mind_blown":
    case "ghost": {
      ctx.save();
      ctx.shadowBlur = 0;
      ctx.fillStyle = DARK_PUPIL;
      const pupilY = exp === "mind_blown" ? ey - curH * 0.14 : ey + yOffset;
      const pupilR = curW * (COZMO_PUPIL_RATIO[exp] ?? 0.16);
      ctx.beginPath();
      ctx.arc(ex, pupilY, pupilR, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      break;
    }

    case "annoyed":
    case "angry":
    case "ninja":
    case "devil":
    case "vampire":
    case "sad": {
      ctx.shadowBlur = 0;
      ctx.fillStyle = s.bgColor;
      const topY = ey - curH / 2 + yOffset;
      const innerX = ex - side * (curW * 0.56);
      const outerX = ex + side * (curW * 0.56);
      ctx.beginPath();
      ctx.moveTo(outerX, topY - 4);
      ctx.lineTo(innerX, topY - 4);
      switch (exp) {
        case "angry":
        case "ninja":
        case "devil":
        case "vampire": {
          ctx.lineTo(innerX, topY + curH * 0.62);
          ctx.lineTo(outerX, topY + curH * 0.04);
          break;
        }
        case "annoyed": {
          ctx.lineTo(innerX, topY + curH * 0.48);
          ctx.lineTo(outerX, topY + curH * 0.05);
          break;
        }
        case "sad": {
          ctx.lineTo(innerX, topY + curH * 0.05);
          ctx.lineTo(outerX, topY + curH * 0.46);
          break;
        }
        default:
          break;
      }
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = Math.max(12, minDim * 0.06);
      break;
    }

    default:
      break;
  }
}

export function drawCozmo(ctx: CanvasRenderingContext2D, s: FaceRenderState): void {
  const { cx, minDim, eyeOffsetX, eyeW, eyeH } = getGeometry(s.width, s.height);
  if (drawCozmoExtra(ctx, s, { cx, minDim, eyeOffsetX, eyeW, eyeH })) return;

  const exp = s.expression;
  const speaking = s.isSpeaking || exp === "talking";
  const cyBase = s.height * (COZMO_CY_RATIO[exp] ?? 0.48);
  const boomP = (s.t * 0.65) % 1;
  const puff = 0.45 + 0.55 * (1 - Math.pow(1 - Math.min(boomP / 0.75, 1), 3));
  const blastShake = exp === "mind_blown" ? (1 - Math.min(boomP / 0.5, 1)) * 4.5 + 1.2 : 0;
  const bounceY = COZMO_BOUNCE_Y[exp]?.(s.t, eyeH) ?? 0;
  const cy = cyBase + bounceY;

  const lookDx =
    COZMO_LOOK_DX[exp]?.(s.t, eyeW, blastShake) ?? Math.sin(s.t * 1.1) * (eyeW * 0.08);
  const lookDy =
    COZMO_LOOK_DY[exp]?.(s.t, eyeH, blastShake) ?? Math.cos(s.t * 0.8) * (eyeH * 0.05);

  const frame: CozmoFrame = {
    ctx,
    s,
    exp,
    speaking,
    cx,
    cy,
    minDim,
    eyeOffsetX,
    eyeW,
    eyeH,
    lookDx,
    lookDy,
    boomP,
    puff,
  };

  ctx.save();
  ctx.shadowColor = exp === "love" ? HEART_PINK : s.eyeColor;
  ctx.shadowBlur = Math.max(12, minDim * 0.06);

  if (!drawCozmoFullFace(frame)) {
    drawCozmoPreEyeAccessories(frame);
    for (const side of [-1, 1] as const) {
      const ex = cx + side * eyeOffsetX + lookDx;
      const ey = cy + lookDy;
      if (!drawCozmoCustomEye(frame, side, ex, ey)) {
        drawStandardEye(frame, side, ex, ey);
      }
    }
  }

  drawCozmoFlourishes(frame);

  // Audio-wave mouth bars whenever speaking (or talking expression)
  if (speaking) {
    ctx.fillStyle = s.eyeColor;
    ctx.shadowColor = s.eyeColor;
    const barW = Math.max(6, eyeW * 0.1);
    const step = barW * 1.8;
    const baseY = cy + eyeH * 0.85;
    for (let i = -2; i <= 2; i++) {
      const barH = Math.max(10, eyeH * (0.12 + Math.abs(Math.sin(s.t * 13 + i * 1.1)) * 0.25));
      roundRectPath(ctx, cx + i * step - barW / 2, baseY - barH / 2, barW, barH, barW / 2);
      ctx.fill();
    }
  }
  ctx.restore();

  drawMoodBadges(ctx, exp, cx, cy, eyeOffsetX, eyeW, eyeH, s.t);
}
