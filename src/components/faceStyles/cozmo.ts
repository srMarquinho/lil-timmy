// Cozmo Glow: big glowing OLED eyes with 100 expressive animations!

import type { Expression } from "../../types.ts";
import { drawCozmoExtra } from "./cozmoExtras.ts";
import {
  ANNOYED_ORANGE,
  DARK_PUPIL,
  HEART_PINK,
  SURPRISE_CORAL,
  THINK_YELLOW,
  WHITE,
  drawCheekLightningBolt,
  drawCheekLightningBolts,
  drawHeart,
  drawSpiral,
  drawStar,
  getGeometry,
  roundRectPath,
  type FaceRenderState,
} from "../faceDrawing.ts";
import { drawMoodBadges, drawSweatDrop } from "./moodBadges.ts";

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

  ctx.save();
  ctx.shadowColor = exp === "love" ? HEART_PINK : s.eyeColor;
  ctx.shadowBlur = Math.max(12, minDim * 0.06);

  // Special full-face Cool Sunglasses
  if (exp === "cool") {
    const lensW = eyeW * 1.28;
    const lensH = eyeH * 0.78;
    const lensY = cy - lensH * 0.48;
    const bridgeH = Math.max(6, eyeH * 0.1);

    ctx.fillStyle = s.eyeColor;
    // Sleek bridge + ear stems
    roundRectPath(ctx, cx - eyeOffsetX * 0.5, lensY + lensH * 0.16, eyeOffsetX, bridgeH, bridgeH / 2);
    ctx.fill();
    for (const side of [-1, 1] as const) {
      const lx = cx + side * eyeOffsetX - lensW / 2;
      roundRectPath(ctx, lx, lensY, lensW, lensH, lensW * 0.24);
      ctx.fill();

      // Dark tinted glass core
      ctx.save();
      ctx.shadowBlur = 0;
      ctx.fillStyle = DARK_PUPIL;
      roundRectPath(
        ctx,
        lx + lensW * 0.07,
        lensY + lensH * 0.09,
        lensW * 0.86,
        lensH * 0.82,
        lensW * 0.18
      );
      ctx.fill();
      ctx.clip();

      // Animated diagonal white shine sweep
      const sweep = ((s.t * 0.7) % 1.8) - 0.4;
      const sx = lx + sweep * lensW;
      ctx.fillStyle = "rgba(255, 255, 255, 0.35)";
      ctx.beginPath();
      ctx.moveTo(sx, lensY);
      ctx.lineTo(sx + lensW * 0.22, lensY);
      ctx.lineTo(sx - lensW * 0.08, lensY + lensH);
      ctx.lineTo(sx - lensW * 0.3, lensY + lensH);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Little confident cool glint
    ctx.fillStyle = WHITE;
    drawStar(
      ctx,
      cx + eyeOffsetX + lensW * 0.48,
      lensY - lensH * 0.06,
      eyeW * 0.16,
      eyeW * 0.04,
      4,
      s.t * 1.2
    );
  } else if (exp === "battery_low") {
    // Centered glowing low-battery meter
    const bw = Math.min(s.width * 0.56, eyeW * 2.5);
    const bh = eyeH * 1.02;
    const bx = cx - bw / 2;
    const by = cy - bh / 2;
    const strokeW = Math.max(5, eyeW * 0.09);

    ctx.strokeStyle = s.eyeColor;
    ctx.lineWidth = strokeW;
    roundRectPath(ctx, bx, by, bw, bh, bh * 0.22);
    ctx.stroke();

    // Terminal nub on the right
    ctx.fillStyle = s.eyeColor;
    roundRectPath(ctx, bx + bw + strokeW * 0.4, cy - bh * 0.22, strokeW * 1.35, bh * 0.44, 4);
    ctx.fill();

    // Blinking single coral low-battery bar inside
    if (Math.sin(s.t * 5) > -0.25) {
      ctx.save();
      ctx.fillStyle = SURPRISE_CORAL;
      ctx.shadowColor = SURPRISE_CORAL;
      const pad = strokeW * 1.45;
      roundRectPath(ctx, bx + pad, by + pad, bw * 0.22, bh - pad * 2, bh * 0.1);
      ctx.fill();
      ctx.restore();
    }
  } else {
    // Headband wrap for ninja
    if (exp === "ninja") {
      const bandY = cy - eyeH * 0.72;
      const bandH = Math.max(12, eyeH * 0.22);
      ctx.fillStyle = s.eyeColor;
      roundRectPath(
        ctx,
        cx - eyeOffsetX - eyeW * 0.72,
        bandY,
        (eyeOffsetX + eyeW * 0.72) * 2,
        bandH,
        bandH / 2
      );
      ctx.fill();

      // Center headband metal plate
      ctx.save();
      ctx.fillStyle = DARK_PUPIL;
      roundRectPath(ctx, cx - eyeW * 0.42, bandY - bandH * 0.22, eyeW * 0.84, bandH * 1.44, 6);
      ctx.fill();
      ctx.strokeStyle = WHITE;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      // Fluttering headband ribbons on the right
      const wave = Math.sin(s.t * 6) * 8;
      ctx.strokeStyle = s.eyeColor;
      ctx.lineWidth = Math.max(5, bandH * 0.45);
      ctx.lineCap = "round";
      for (const offset of [0, 12] as const) {
        ctx.beginPath();
        ctx.moveTo(cx + eyeOffsetX + eyeW * 0.68, bandY + bandH * 0.5);
        ctx.quadraticCurveTo(
          cx + eyeOffsetX + eyeW * 1.05,
          bandY + offset + wave * 0.6,
          cx + eyeOffsetX + eyeW * 1.28,
          bandY + offset + 12 + wave
        );
        ctx.stroke();
      }
    }

    // Nerd eyeglasses bridge
    if (exp === "nerd") {
      ctx.strokeStyle = s.eyeColor;
      ctx.lineWidth = Math.max(5, eyeW * 0.1);
      ctx.beginPath();
      ctx.arc(cx, cy - eyeH * 0.05, eyeOffsetX * 0.36, 1.15 * Math.PI, 1.85 * Math.PI);
      ctx.stroke();
    }

    // Pirate diagonal eyepatch strap across face
    if (exp === "pirate") {
      ctx.save();
      ctx.strokeStyle = s.eyeColor;
      ctx.globalAlpha = 0.7;
      ctx.lineWidth = Math.max(5, eyeW * 0.1);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - eyeOffsetX - eyeW * 0.85, cy - eyeH * 0.9);
      ctx.lineTo(cx + eyeOffsetX + eyeW * 0.85, cy + eyeH * 0.48);
      ctx.stroke();
      ctx.restore();
    }

    for (const side of [-1, 1] as const) {
      const ex = cx + side * eyeOffsetX + lookDx;
      const ey = cy + lookDy;

      if (exp === "love") {
        const beat = 1 + Math.pow(Math.max(0, Math.sin(s.t * 3.8)), 6) * 0.14;
        ctx.shadowColor = HEART_PINK;
        drawHeart(ctx, ex, ey, eyeW * 0.6 * beat, HEART_PINK);
        continue;
      }

      if (exp === "starry") {
        const pulse = 1 + Math.sin(s.t * 6 + side) * 0.08;
        const outerR = eyeW * 0.62 * pulse;
        ctx.fillStyle = s.eyeColor;
        drawStar(ctx, ex, ey, outerR, outerR * 0.44, 5, Math.sin(s.t * 2) * 0.18);
        ctx.fillStyle = WHITE;
        drawStar(ctx, ex, ey, outerR * 0.42, outerR * 0.18, 5, Math.sin(s.t * 2) * 0.18);
        continue;
      }

      if (exp === "dizzy") {
        ctx.strokeStyle = s.eyeColor;
        drawSpiral(
          ctx,
          ex,
          ey,
          eyeW * 0.48,
          side * s.t * 5.5,
          Math.max(4.5, eyeW * 0.085)
        );
        continue;
      }

      if (exp === "loading") {
        const lr = eyeW * 0.46;
        const spin = s.t * 5.2 + (side === 1 ? Math.PI : 0);
        ctx.strokeStyle = s.eyeColor;
        ctx.lineWidth = Math.max(6, eyeW * 0.12);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(ex, ey, lr, spin, spin + Math.PI * 1.45);
        ctx.stroke();
        ctx.fillStyle = WHITE;
        ctx.beginPath();
        ctx.arc(ex, ey, lr * (0.2 + 0.08 * Math.sin(s.t * 6)), 0, Math.PI * 2);
        ctx.fill();
        continue;
      }

      if (exp === "glitch") {
        const gw = eyeW * 1.08;
        const gh = eyeH * 1.05;
        const slices = 5;
        const sliceH = gh / slices;
        for (let k = 0; k < slices; k++) {
          const jitter =
            Math.sin(s.t * 29 + k * 7.3 + side * 3) > 0.05
              ? Math.sin(s.t * 53 + k * 11) * eyeW * 0.26
              : 0;
          ctx.fillStyle = k === 2 && jitter !== 0 ? WHITE : s.eyeColor;
          roundRectPath(
            ctx,
            ex - gw / 2 + jitter,
            ey - gh / 2 + k * sliceH + 1,
            gw,
            sliceH - 2,
            4
          );
          ctx.fill();
        }
        // Flickering digital glitch pixel blocks near the eye
        for (let b = 0; b < 3; b++) {
          const bx = ex + Math.sin(s.t * 37 + b * 9 + side * 5) * (gw * 0.72);
          const by = ey + Math.cos(s.t * 43 + b * 7 + side * 2) * (gh * 0.62);
          const bw = Math.max(8, eyeW * (0.16 + ((b + 1) % 2) * 0.12));
          const bh = Math.max(4, eyeH * 0.07);
          ctx.fillStyle = b === 1 ? WHITE : s.eyeColor;
          ctx.fillRect(bx - bw / 2, by - bh / 2, bw, bh);
        }
        continue;
      }

      if (exp === "fire") {
        const fh = eyeH * 1.18;
        const fw = eyeW * 0.96;
        const flicker = Math.sin(s.t * 14 + side * 2) * (eyeW * 0.1);
        ctx.fillStyle = s.eyeColor;
        ctx.beginPath();
        ctx.moveTo(ex, ey - fh * 0.62);
        ctx.bezierCurveTo(
          ex + fw * 0.68 + flicker,
          ey - fh * 0.12,
          ex + fw * 0.56,
          ey + fh * 0.52,
          ex,
          ey + fh * 0.5
        );
        ctx.bezierCurveTo(
          ex - fw * 0.56,
          ey + fh * 0.52,
          ex - fw * 0.68 + flicker,
          ey - fh * 0.12,
          ex,
          ey - fh * 0.62
        );
        ctx.fill();

        ctx.fillStyle = WHITE;
        ctx.beginPath();
        ctx.moveTo(ex - flicker * 0.3, ey - fh * 0.24);
        ctx.bezierCurveTo(
          ex + fw * 0.3,
          ey + fh * 0.04,
          ex + fw * 0.25,
          ey + fh * 0.42,
          ex,
          ey + fh * 0.42
        );
        ctx.bezierCurveTo(
          ex - fw * 0.25,
          ey + fh * 0.42,
          ex - fw * 0.3,
          ey + fh * 0.04,
          ex - flicker * 0.3,
          ey - fh * 0.24
        );
        ctx.fill();
        continue;
      }

      if (exp === "alien") {
        ctx.save();
        ctx.translate(ex, ey);
        ctx.rotate(side * -0.34);
        ctx.fillStyle = s.eyeColor;
        ctx.beginPath();
        ctx.ellipse(0, 0, eyeW * 0.62, eyeH * 0.38, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = WHITE;
        ctx.beginPath();
        ctx.ellipse(-eyeW * 0.18, -eyeH * 0.1, eyeW * 0.14, eyeH * 0.08, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        continue;
      }

      if (exp === "cat") {
        // Pointy cat ear perched above each eye
        const earY = ey - eyeH * 0.68;
        ctx.strokeStyle = s.eyeColor;
        ctx.lineWidth = Math.max(4.5, eyeW * 0.08);
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(ex - side * eyeW * 0.35, earY + eyeH * 0.18);
        ctx.lineTo(ex + side * eyeW * 0.15, earY - eyeH * 0.28);
        ctx.lineTo(ex + side * eyeW * 0.46, earY + eyeH * 0.18);
        ctx.stroke();

        // Almond cat eye with vertical slit pupil
        ctx.fillStyle = s.eyeColor;
        ctx.beginPath();
        ctx.ellipse(ex, ey, eyeW * 0.56, eyeH * 0.48, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.shadowBlur = 0;
        ctx.fillStyle = DARK_PUPIL;
        ctx.beginPath();
        ctx.ellipse(ex + lookDx * 0.4, ey, eyeW * 0.12, eyeH * 0.36, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = WHITE;
        ctx.beginPath();
        ctx.arc(ex - eyeW * 0.14, ey - eyeH * 0.16, eyeW * 0.09, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        continue;
      }

      if (exp === "pirate" && side === 1) {
        // Dark pirate eyepatch over the right eye
        ctx.fillStyle = DARK_PUPIL;
        ctx.strokeStyle = s.eyeColor;
        ctx.lineWidth = Math.max(5, eyeW * 0.09);
        roundRectPath(ctx, ex - eyeW * 0.58, ey - eyeH * 0.46, eyeW * 1.16, eyeH * 0.92, eyeW * 0.34);
        ctx.fill();
        ctx.stroke();
        continue;
      }

      if (exp === "nerd") {
        const frameR = eyeW * 0.64;
        ctx.strokeStyle = s.eyeColor;
        ctx.lineWidth = Math.max(5, eyeW * 0.1);
        ctx.beginPath();
        ctx.arc(ex, ey, frameR, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = s.eyeColor;
        roundRectPath(ctx, ex - eyeW * 0.36, ey - eyeH * 0.36, eyeW * 0.72, eyeH * 0.72, eyeW * 0.24);
        ctx.fill();
        continue;
      }

      if (exp === "laser") {
        const curW = eyeW * 1.12;
        const curH = eyeH * 0.96;
        ctx.fillStyle = s.eyeColor;
        roundRectPath(ctx, ex - curW / 2, ey - curH / 2, curW, curH, curW * 0.34);
        ctx.fill();

        // White-hot laser core
        ctx.fillStyle = WHITE;
        ctx.beginPath();
        ctx.arc(ex, ey, curW * 0.2, 0, Math.PI * 2);
        ctx.fill();

        // Twin glowing beams shooting downward
        const beamW = curW * (0.34 + Math.sin(s.t * 28) * 0.08);
        ctx.fillStyle = s.eyeColor;
        ctx.fillRect(ex - beamW / 2, ey, beamW, s.height - ey);
        ctx.fillStyle = WHITE;
        ctx.fillRect(ex - beamW * 0.22, ey, beamW * 0.44, s.height - ey);
        continue;
      }

      if (exp === "dead") {
        const r = eyeW * 0.38;
        const sway = Math.sin(s.t * 2.2) * 0.08;
        ctx.save();
        ctx.translate(ex, ey);
        ctx.rotate(sway);
        ctx.strokeStyle = s.eyeColor;
        ctx.lineWidth = Math.max(7, eyeW * 0.15);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-r, -r);
        ctx.lineTo(r, r);
        ctx.moveTo(r, -r);
        ctx.lineTo(-r, r);
        ctx.stroke();
        ctx.restore();
        continue;
      }

      if (exp === "money") {
        const pulse = 1 + Math.sin(s.t * 5 + side) * 0.07;
        ctx.save();
        ctx.fillStyle = s.eyeColor;
        ctx.font = `900 ${Math.round(eyeH * 1.15 * pulse)}px system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("$", ex, ey + eyeH * 0.04);
        ctx.restore();
        continue;
      }

      if (exp === "laugh" || exp === "crying") {
        // Bouncy > < eyes (shared by laughing & waterfall crying)
        const r = eyeW * 0.4;
        ctx.strokeStyle = s.eyeColor;
        ctx.lineWidth = Math.max(7, eyeW * 0.14);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(ex + side * r * 0.85, ey - r * 0.65);
        ctx.lineTo(ex - side * r * 0.65, ey);
        ctx.lineTo(ex + side * r * 0.85, ey + r * 0.65);
        ctx.stroke();

        // Twin waterfall tear streams for crying
        if (exp === "crying") {
          const streamW = eyeW * 0.44;
          const startY = ey + r * 0.55;
          const streamH = Math.max(40, s.height - startY);
          ctx.save();
          ctx.fillStyle = s.eyeColor;
          ctx.globalAlpha = 0.72;
          ctx.fillRect(ex - streamW / 2, startY, streamW, streamH);
          ctx.fillStyle = WHITE;
          ctx.globalAlpha = 0.5;
          for (let d = 0; d < 4; d++) {
            const dp = (s.t * 2.4 + d * 0.25 + (side === 1 ? 0.12 : 0)) % 1;
            const dy = startY + dp * streamH;
            ctx.beginPath();
            ctx.arc(ex + Math.sin(d * 3 + side) * streamW * 0.22, dy, Math.max(4, streamW * 0.16), 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
        continue;
      }

      if (exp === "radar") {
        const rr = eyeW * 0.54;
        ctx.strokeStyle = s.eyeColor;
        ctx.lineWidth = Math.max(3.5, eyeW * 0.065);
        ctx.beginPath();
        ctx.arc(ex, ey, rr, 0, Math.PI * 2);
        ctx.stroke();

        ctx.save();
        ctx.globalAlpha = 0.45;
        ctx.lineWidth = Math.max(2, eyeW * 0.035);
        ctx.beginPath();
        ctx.arc(ex, ey, rr * 0.55, 0, Math.PI * 2);
        ctx.moveTo(ex - rr, ey);
        ctx.lineTo(ex + rr, ey);
        ctx.moveTo(ex, ey - rr);
        ctx.lineTo(ex, ey + rr);
        ctx.stroke();
        ctx.restore();

        // Rotating radar sweep + target blip
        const sweep = s.t * 3.2 + (side === 1 ? 0.8 : 0);
        ctx.strokeStyle = WHITE;
        ctx.lineWidth = Math.max(3.5, eyeW * 0.06);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(ex, ey);
        ctx.lineTo(ex + Math.cos(sweep) * rr * 0.92, ey + Math.sin(sweep) * rr * 0.92);
        ctx.stroke();

        const blipAlpha = 0.35 + 0.65 * Math.abs(Math.sin(s.t * 4 + side));
        ctx.save();
        ctx.globalAlpha = blipAlpha;
        ctx.fillStyle = WHITE;
        ctx.beginPath();
        ctx.arc(ex + side * rr * 0.42, ey - rr * 0.3, Math.max(4, rr * 0.12), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        continue;
      }

      if (exp === "hypnotized") {
        const maxR = eyeW * 0.58;
        ctx.strokeStyle = s.eyeColor;
        for (let rIdx = 0; rIdx < 3; rIdx++) {
          const rp = (s.t * 1.4 + rIdx * 0.33) % 1;
          ctx.save();
          ctx.globalAlpha = 1 - rp * 0.85;
          ctx.lineWidth = Math.max(4, eyeW * 0.075);
          ctx.beginPath();
          ctx.arc(ex, ey, Math.max(4, rp * maxR), 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        continue;
      }

      if (exp === "superhero") {
        // Domino mask lens with glowing heroic white slit
        const mw = eyeW * 1.32;
        const mh = eyeH * 0.78;
        ctx.fillStyle = s.eyeColor;
        roundRectPath(ctx, ex - mw / 2, ey - mh / 2, mw, mh, mw * 0.28);
        ctx.fill();

        ctx.fillStyle = WHITE;
        ctx.beginPath();
        ctx.moveTo(ex - side * mw * 0.3, ey - mh * 0.06);
        ctx.lineTo(ex + side * mw * 0.34, ey - mh * 0.24);
        ctx.lineTo(ex + side * mw * 0.26, ey + mh * 0.2);
        ctx.lineTo(ex - side * mw * 0.28, ey + mh * 0.14);
        ctx.closePath();
        ctx.fill();
        continue;
      }

      if (exp === "detective" && side === 1) {
        // Enlarged eye inside a glowing magnifying glass!
        const mr = eyeW * 0.68;
        ctx.fillStyle = s.eyeColor;
        ctx.beginPath();
        ctx.arc(ex, ey, mr * 0.74, 0, Math.PI * 2);
        ctx.fill();

        ctx.save();
        ctx.shadowBlur = 0;
        ctx.fillStyle = DARK_PUPIL;
        ctx.beginPath();
        ctx.arc(ex + lookDx * 0.5, ey, mr * 0.32, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = WHITE;
        ctx.beginPath();
        ctx.arc(ex - mr * 0.22, ey - mr * 0.22, mr * 0.14, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Magnifying glass rim & handle
        ctx.strokeStyle = WHITE;
        ctx.lineWidth = Math.max(5, eyeW * 0.1);
        ctx.beginPath();
        ctx.arc(ex, ey, mr, 0, Math.PI * 2);
        ctx.stroke();
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(ex + mr * 0.72, ey + mr * 0.72);
        ctx.lineTo(ex + mr * 1.32, ey + mr * 1.32);
        ctx.stroke();
        continue;
      }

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
        continue;
      }

      if (exp === "happy" || exp === "music" || exp === "party" || exp === "king" || exp === "angel" || exp === "hungry" || (exp === "wink" && side === 1)) {
        ctx.strokeStyle = s.eyeColor;
        ctx.lineWidth = Math.max(6, eyeW * 0.13);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.arc(ex, ey + eyeH * 0.22, eyeW * 0.46, 1.15 * Math.PI, 1.85 * Math.PI);
        ctx.stroke();
        continue;
      }

      let curW = eyeW * 1.08;
      let curH = eyeH * 1.05;
      let yOffset = 0;

      if (exp === "excited" || exp === "lightning") {
        curW = eyeW * 1.16;
        curH = eyeH * 1.18 + Math.sin(s.t * 9) * (eyeH * 0.05);
      } else if (exp === "puppy") {
        curW = eyeW * 1.24;
        curH = eyeH * 1.26 + Math.sin(s.t * 4) * (eyeH * 0.03);
      } else if (exp === "surprised" || exp === "scared" || exp === "mind_blown") {
        curW = eyeW * 1.14;
        curH = eyeH * 1.24;
      } else if (exp === "thinking") {
        curH = side === -1 ? eyeH * 0.64 : eyeH * 1.1;
      } else if (exp === "detective" && side === -1) {
        curH = eyeH * 0.56;
        yOffset = eyeH * 0.06;
      } else if (exp === "skeptical") {
        if (side === -1) {
          curH = eyeH * 0.56;
          yOffset = eyeH * 0.08;
        } else {
          curH = eyeH * 1.12;
          yOffset = -eyeH * 0.12;
        }
      } else if (exp === "silly") {
        const alt = Math.sin(s.t * 6) * 0.1;
        if (side === -1) {
          curW = eyeW * (1.22 + alt);
          curH = eyeH * (1.25 + alt);
        } else {
          curW = eyeW * (0.78 - alt);
          curH = eyeH * (0.62 - alt);
          yOffset = eyeH * 0.06;
        }
      } else if (exp === "shy") {
        curW = eyeW * 0.9;
        curH = eyeH * 0.82;
        yOffset = eyeH * 0.06;
      } else if (speaking) {
        curH = eyeH * (0.98 + Math.abs(Math.sin(s.t * 10)) * 0.14);
      } else if (exp === "annoyed" || exp === "devil" || exp === "vampire") {
        curH = eyeH * 0.74;
      } else if (exp === "angry" || exp === "ninja") {
        curH = eyeH * 0.64;
      } else if (exp === "sad" || exp === "frozen") {
        curH = eyeH * 0.82;
      }

      ctx.fillStyle = s.eyeColor;
      roundRectPath(ctx, ex - curW / 2, ey - curH / 2 + yOffset, curW, curH, curW * 0.34);
      ctx.fill();

      // Icicles hanging off frozen eyes
      if (exp === "frozen") {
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
      }

      // Huge shimmering double highlights for puppy eyes
      if (exp === "puppy") {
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
      }

      // Trembling hollow pupils (staring upward for mind_blown, or spooky ghost eyes)
      if (exp === "scared" || exp === "mind_blown" || exp === "ghost") {
        ctx.save();
        ctx.shadowBlur = 0;
        ctx.fillStyle = DARK_PUPIL;
        const pupilY = exp === "mind_blown" ? ey - curH * 0.14 : ey + yOffset;
        const pupilR = curW * (COZMO_PUPIL_RATIO[exp] ?? 0.16);
        ctx.beginPath();
        ctx.arc(ex, pupilY, pupilR, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Slanted top eyelids for annoyed / angry / ninja / devil / vampire / sad
      if (
        exp === "annoyed" ||
        exp === "angry" ||
        exp === "ninja" ||
        exp === "devil" ||
        exp === "vampire" ||
        exp === "sad"
      ) {
        ctx.shadowBlur = 0;
        ctx.fillStyle = s.bgColor;
        const topY = ey - curH / 2 + yOffset;
        const innerX = ex - side * (curW * 0.56);
        const outerX = ex + side * (curW * 0.56);
        ctx.beginPath();
        ctx.moveTo(outerX, topY - 4);
        ctx.lineTo(innerX, topY - 4);
        if (exp === "angry" || exp === "ninja" || exp === "devil" || exp === "vampire") {
          ctx.lineTo(innerX, topY + curH * 0.62);
          ctx.lineTo(outerX, topY + curH * 0.04);
        } else if (exp === "annoyed") {
          ctx.lineTo(innerX, topY + curH * 0.48);
          ctx.lineTo(outerX, topY + curH * 0.05);
        } else {
          ctx.lineTo(innerX, topY + curH * 0.05);
          ctx.lineTo(outerX, topY + curH * 0.46);
        }
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = Math.max(12, minDim * 0.06);
      }
    }
  }

  // Extra expression flourishes (lightning bolt cheeks, tear drop, sparkles, notes, confetti, mind blown, cat whiskers)
  if (["happy", "love", "shy", "puppy", "cat"].includes(exp)) {
    drawCheekLightningBolts(
      ctx,
      cx,
      cy + eyeH * 0.48,
      eyeOffsetX + eyeW * 0.52,
      exp === "shy" || exp === "puppy" ? 22 : 18
    );
  } else if (exp === "wink") {
    drawCheekLightningBolt(ctx, cx + eyeOffsetX + eyeW * 0.52, cy + eyeH * 0.46, 18, 1);
  }

  if (exp === "cat") {
    ctx.save();
    ctx.strokeStyle = s.eyeColor;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = Math.max(3, eyeW * 0.055);
    ctx.lineCap = "round";
    for (const side of [-1, 1] as const) {
      const wx = cx + side * (eyeOffsetX + eyeW * 0.65);
      const wy = cy + eyeH * 0.25;
      for (const row of [-1, 0, 1] as const) {
        ctx.beginPath();
        ctx.moveTo(wx, wy + row * 12);
        ctx.lineTo(wx + side * eyeW * 0.36, wy + row * 18);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  if (exp === "music") {
    ctx.save();
    ctx.fillStyle = s.eyeColor;
    ctx.font = `bold ${Math.max(24, Math.round(eyeH * 0.36))}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    for (const [side, sym, offset] of [
      [-1, "♪", 0],
      [1, "♫", 0.5],
    ] as const) {
      const p = (s.t * 0.75 + offset) % 1;
      ctx.globalAlpha = Math.sin(p * Math.PI);
      const nx = cx + side * (eyeOffsetX + eyeW * 0.7) + Math.sin(s.t * 4 + offset) * 8;
      const ny = cy - eyeH * 0.2 - p * eyeH * 0.75;
      ctx.fillText(sym, nx, ny);
    }
    ctx.restore();
  }

  if (exp === "party") {
    const colors = [s.eyeColor, THINK_YELLOW, HEART_PINK, SURPRISE_CORAL, WHITE];
    ctx.save();
    for (let i = 0; i < 8; i++) {
      const p = (s.t * 0.9 + i * 0.13) % 1;
      const angle = -Math.PI + (i / 7) * Math.PI;
      const dist = eyeOffsetX * (0.4 + p * 1.15);
      const px = cx + Math.cos(angle) * dist;
      const py = cy - eyeH * 0.35 + Math.sin(angle) * dist * 0.75 + p * 22;
      ctx.globalAlpha = 1 - p;
      ctx.fillStyle = colors[i % colors.length];
      ctx.beginPath();
      ctx.arc(px, py, Math.max(4, eyeW * 0.08), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (exp === "mind_blown") {
    const baseX = cx + lookDx * 0.5;
    const baseY = cy - eyeH * 0.52;
    const cloudH = Math.min(cy - minDim * 0.12, eyeH * 1.55) * puff;
    const capY = baseY - cloudH * 0.82;
    const capW = eyeW * 1.55 * puff;

    ctx.save();

    // Shocked open "O" mouth right below his eyes when not speaking
    if (!speaking) {
      ctx.strokeStyle = s.eyeColor;
      ctx.lineWidth = Math.max(5, eyeW * 0.09);
      ctx.beginPath();
      ctx.ellipse(
        cx + lookDx,
        cy + eyeH * 0.78 + lookDy,
        eyeW * 0.18,
        eyeH * 0.16,
        0,
        0,
        Math.PI * 2
      );
      ctx.stroke();
    }

    // 1. Double expanding shockwave rings
    for (let ring = 0; ring < 2; ring++) {
      const rp = (boomP + ring * 0.45) % 1;
      ctx.save();
      ctx.strokeStyle = ring === 0 ? s.eyeColor : THINK_YELLOW;
      ctx.shadowColor = ctx.strokeStyle;
      ctx.globalAlpha = (1 - rp) * 0.85;
      ctx.lineWidth = Math.max(3, eyeW * 0.07 * (1 - rp * 0.5));
      ctx.beginPath();
      ctx.ellipse(
        baseX,
        capY,
        eyeW * (0.55 + rp * 2.1),
        eyeH * (0.28 + rp * 0.95),
        0,
        0,
        Math.PI * 2
      );
      ctx.stroke();
      ctx.restore();
    }

    // 2. Jagged starburst flash right at the eruption point
    ctx.save();
    ctx.fillStyle = THINK_YELLOW;
    ctx.shadowColor = THINK_YELLOW;
    drawStar(ctx, baseX, baseY, eyeW * 0.65 * puff, eyeW * 0.28 * puff, 12, s.t * 1.8);
    ctx.fillStyle = WHITE;
    drawStar(ctx, baseX, baseY, eyeW * 0.36 * puff, eyeW * 0.14 * puff, 12, -s.t * 1.8);
    ctx.restore();

    // 3. Rising glowing blast stem column
    const stemW = eyeW * 0.52 * puff;
    ctx.save();
    ctx.fillStyle = ANNOYED_ORANGE;
    ctx.shadowColor = SURPRISE_CORAL;
    ctx.beginPath();
    ctx.moveTo(baseX - stemW * 0.75, baseY);
    ctx.quadraticCurveTo(baseX - stemW * 0.25, baseY - cloudH * 0.45, baseX - stemW * 0.48, capY);
    ctx.lineTo(baseX + stemW * 0.48, capY);
    ctx.quadraticCurveTo(baseX + stemW * 0.25, baseY - cloudH * 0.45, baseX + stemW * 0.75, baseY);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = THINK_YELLOW;
    roundRectPath(ctx, baseX - stemW * 0.22, capY, stemW * 0.44, baseY - capY, stemW * 0.2);
    ctx.fill();
    ctx.restore();

    // 4. Billowing mushroom cloud cap (layered puffs!)
    const lobes: Array<[number, number, number, string]> = [
      [-capW * 0.62, capY + eyeH * 0.08, eyeW * 0.52 * puff, SURPRISE_CORAL],
      [capW * 0.62, capY + eyeH * 0.08, eyeW * 0.52 * puff, SURPRISE_CORAL],
      [-capW * 0.3, capY - eyeH * 0.12, eyeW * 0.58 * puff, ANNOYED_ORANGE],
      [capW * 0.3, capY - eyeH * 0.12, eyeW * 0.58 * puff, ANNOYED_ORANGE],
      [0, capY - eyeH * 0.22, eyeW * 0.66 * puff, THINK_YELLOW],
      [-capW * 0.28, capY + eyeH * 0.02, eyeW * 0.36 * puff, s.eyeColor],
      [capW * 0.28, capY + eyeH * 0.02, eyeW * 0.36 * puff, s.eyeColor],
      [0, capY - eyeH * 0.05, eyeW * 0.42 * puff, WHITE],
    ];
    for (const [lx, ly, lr, color] of lobes) {
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      ctx.beginPath();
      ctx.arc(baseX + lx, ly, Math.max(4, lr), 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Flying stars & spark debris blasting outward in an arc
    const sparkColors = [THINK_YELLOW, SURPRISE_CORAL, s.eyeColor, WHITE];
    for (let i = 0; i < 10; i++) {
      const sp = (boomP + i * 0.09) % 1;
      const sideAngle = -Math.PI * 0.92 + (i / 9) * (Math.PI * 0.84);
      const speed = eyeW * (1.5 + (i % 3) * 0.55);
      const sx = baseX + Math.cos(sideAngle) * speed * sp;
      const sy = capY + Math.sin(sideAngle) * speed * 0.72 * sp + sp * sp * eyeH * 0.42;
      const sr = Math.max(4, eyeW * (0.14 - sp * 0.06));
      const color = sparkColors[i % sparkColors.length];

      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - sp * 0.9);
      ctx.fillStyle = color;
      ctx.shadowColor = color;
      if (i % 2 === 0) {
        drawStar(ctx, sx, sy, sr, sr * 0.32, 4, s.t * 4 + i);
      } else {
        ctx.beginPath();
        ctx.arc(sx, sy, sr * 0.55, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  if (exp === "king") {
    const cw = eyeW * 1.45;
    const ch = eyeH * 0.68;
    const crownY = cy - eyeH * 0.72 + Math.sin(s.t * 2.5) * 4;
    ctx.save();
    ctx.fillStyle = THINK_YELLOW;
    ctx.shadowColor = THINK_YELLOW;
    ctx.beginPath();
    ctx.moveTo(cx - cw * 0.5, crownY);
    ctx.lineTo(cx - cw * 0.55, crownY - ch * 0.85);
    ctx.lineTo(cx - cw * 0.22, crownY - ch * 0.42);
    ctx.lineTo(cx, crownY - ch);
    ctx.lineTo(cx + cw * 0.22, crownY - ch * 0.42);
    ctx.lineTo(cx + cw * 0.55, crownY - ch * 0.85);
    ctx.lineTo(cx + cw * 0.5, crownY);
    ctx.closePath();
    ctx.fill();
    // Glowing jewels
    for (const [jx, col] of [
      [-cw * 0.28, s.eyeColor],
      [0, HEART_PINK],
      [cw * 0.28, s.eyeColor],
    ] as const) {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(cx + jx, crownY - ch * 0.22, Math.max(5, eyeW * 0.08), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  if (exp === "angel") {
    const haloY = cy - eyeH * 0.88 + Math.sin(s.t * 2.6) * 5;
    ctx.save();
    ctx.strokeStyle = THINK_YELLOW;
    ctx.shadowColor = THINK_YELLOW;
    ctx.lineWidth = Math.max(6, eyeW * 0.11);
    ctx.beginPath();
    ctx.ellipse(cx, haloY, eyeW * 0.82, eyeH * 0.22, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  if (exp === "devil") {
    ctx.save();
    ctx.fillStyle = SURPRISE_CORAL;
    ctx.shadowColor = SURPRISE_CORAL;
    for (const side of [-1, 1] as const) {
      const hx = cx + side * eyeOffsetX;
      const hy = cy - eyeH * 0.58;
      ctx.beginPath();
      ctx.moveTo(hx - eyeW * 0.22, hy);
      ctx.quadraticCurveTo(hx + side * eyeW * 0.18, hy - eyeH * 0.65, hx + side * eyeW * 0.45, hy - eyeH * 0.72);
      ctx.quadraticCurveTo(hx + side * eyeW * 0.3, hy - eyeH * 0.18, hx + eyeW * 0.22, hy);
      ctx.closePath();
      ctx.fill();
    }
    if (!speaking) {
      ctx.strokeStyle = s.eyeColor;
      ctx.lineWidth = Math.max(5, eyeW * 0.085);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(cx, cy + eyeH * 0.66, eyeW * 0.45, 0.18 * Math.PI, 0.82 * Math.PI);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (exp === "vampire" && !speaking) {
    const my = cy + eyeH * 0.68;
    const mw = eyeW * 0.95;
    ctx.save();
    ctx.strokeStyle = s.eyeColor;
    ctx.lineWidth = Math.max(5, eyeW * 0.085);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(cx, my - mw * 0.18, mw * 0.48, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();
    // Pointy white vampire fangs
    ctx.fillStyle = WHITE;
    for (const side of [-1, 1] as const) {
      const fx = cx + side * mw * 0.24;
      const fy = my + mw * 0.22;
      ctx.beginPath();
      ctx.moveTo(fx - 7, fy);
      ctx.lineTo(fx + 7, fy);
      ctx.lineTo(fx, fy + Math.max(14, eyeH * 0.24));
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  if (exp === "gamer") {
    const archR = eyeOffsetX + eyeW * 0.76;
    ctx.save();
    ctx.strokeStyle = s.eyeColor;
    ctx.lineWidth = Math.max(7, eyeW * 0.13);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(cx, cy, archR, Math.PI * 1.04, Math.PI * 1.96);
    ctx.stroke();
    ctx.fillStyle = s.eyeColor;
    for (const side of [-1, 1] as const) {
      roundRectPath(
        ctx,
        cx + side * archR - eyeW * 0.2,
        cy - eyeH * 0.34,
        eyeW * 0.4,
        eyeH * 0.72,
        eyeW * 0.16
      );
      ctx.fill();
    }
    ctx.restore();
  }

  if (exp === "superhero") {
    // Connecting mask bridge + animated speed lines
    ctx.save();
    ctx.fillStyle = s.eyeColor;
    roundRectPath(ctx, cx - eyeOffsetX * 0.5, cy - eyeH * 0.18, eyeOffsetX, eyeH * 0.28, 8);
    ctx.fill();
    ctx.strokeStyle = WHITE;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      const sp = (s.t * 1.9 + i * 0.25) % 1;
      const sy = cy - eyeH * 0.7 + i * eyeH * 0.48;
      const sx = s.width * (1.1 - sp * 1.3);
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + eyeW * 0.85, sy);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (exp === "ghost") {
    const gw = eyeOffsetX * 2 + eyeW * 1.5;
    const gh = eyeH * 1.75;
    const gx = cx - gw / 2;
    const gy = cy - gh * 0.48;
    ctx.save();
    ctx.strokeStyle = s.eyeColor;
    ctx.lineWidth = Math.max(4, eyeW * 0.075);
    ctx.beginPath();
    ctx.arc(cx, gy + gw * 0.35, gw * 0.5, Math.PI, 0);
    ctx.lineTo(gx + gw, gy + gh * 0.85);
    for (let i = 4; i >= 0; i--) {
      const wx = gx + (i / 4) * gw;
      const wy = gy + gh * 0.85 + (i % 2 === 0 ? 12 : -10);
      ctx.lineTo(wx, wy);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = s.eyeColor;
    ctx.fill();
    ctx.restore();
  }

  if (exp === "frozen") {
    ctx.save();
    ctx.fillStyle = WHITE;
    for (let i = 0; i < 8; i++) {
      const fp = (s.t * 0.55 + i * 0.14) % 1;
      const fx = ((i * 113 + Math.sin(s.t * 2 + i) * 24) % Math.max(100, s.width));
      const fy = fp * s.height;
      ctx.globalAlpha = Math.sin(fp * Math.PI) * 0.8;
      drawStar(ctx, fx, fy, 7, 2.5, 6, s.t + i);
    }
    ctx.restore();
  }

  if (exp === "hungry" && !speaking) {
    // Cute glowing ramen bowl with chopsticks and rising steam!
    const bw = eyeW * 1.35;
    const bh = eyeH * 0.54;
    const by = cy + eyeH * 0.72;
    ctx.save();
    ctx.fillStyle = s.eyeColor;
    ctx.beginPath();
    ctx.arc(cx, by, bw * 0.5, 0, Math.PI);
    ctx.closePath();
    ctx.fill();

    // Rim + chopsticks
    ctx.strokeStyle = WHITE;
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(cx - bw * 0.52, by);
    ctx.lineTo(cx + bw * 0.52, by);
    ctx.moveTo(cx + bw * 0.1, by - 4);
    ctx.lineTo(cx + bw * 0.65, by - bh * 0.55);
    ctx.moveTo(cx - bw * 0.05, by - 4);
    ctx.lineTo(cx + bw * 0.58, by - bh * 0.35);
    ctx.stroke();

    // Wavy rising steam
    ctx.strokeStyle = THINK_YELLOW;
    ctx.lineWidth = 3;
    for (const sx of [-bw * 0.22, 0, bw * 0.22]) {
      const sp = (s.t * 1.2 + sx * 0.01) % 1;
      ctx.globalAlpha = Math.sin(sp * Math.PI);
      ctx.beginPath();
      ctx.moveTo(cx + sx, by - 6 - sp * 18);
      ctx.quadraticCurveTo(cx + sx + 6, by - 14 - sp * 18, cx + sx, by - 24 - sp * 18);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (exp === "lightning") {
    ctx.save();
    ctx.strokeStyle = WHITE;
    ctx.shadowColor = s.eyeColor;
    ctx.lineWidth = Math.max(4, eyeW * 0.075);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    // Crackling lightning arc between the eyes
    const j1 = Math.sin(s.t * 35) * 14;
    const j2 = Math.cos(s.t * 42) * 14;
    ctx.beginPath();
    ctx.moveTo(cx - eyeOffsetX * 0.45, cy);
    ctx.lineTo(cx - eyeOffsetX * 0.15, cy - 12 + j1);
    ctx.lineTo(cx + eyeOffsetX * 0.15, cy + 12 + j2);
    ctx.lineTo(cx + eyeOffsetX * 0.45, cy);
    ctx.stroke();
    ctx.restore();
  }

  if (exp === "sad") {
    const dropP = (s.t * 0.85) % 1;
    drawSweatDrop(
      ctx,
      cx - eyeOffsetX - eyeW * 0.3,
      cy + eyeH * 0.4 + dropP * eyeH * 0.45,
      Math.max(8, eyeW * 0.12),
      s.eyeColor
    );
  }

  if (exp === "laugh") {
    for (const side of [-1, 1] as const) {
      const pop = (s.t * 1.8) % 1;
      drawSweatDrop(
        ctx,
        cx + side * (eyeOffsetX + eyeW * 0.58 + pop * eyeW * 0.2),
        cy + eyeH * 0.15 - pop * eyeH * 0.18,
        Math.max(7, eyeW * 0.1),
        s.eyeColor
      );
    }
  }

  if (["excited", "starry", "money"].includes(exp)) {
    ctx.fillStyle = WHITE;
    for (const [sx, sy, phase] of [
      [cx - eyeOffsetX - eyeW * 0.72, cy - eyeH * 0.52, 0],
      [cx + eyeOffsetX + eyeW * 0.74, cy - eyeH * 0.48, 1.6],
      [cx, cy - eyeH * 0.65, 3.1],
    ] as const) {
      const r = Math.max(5, eyeW * 0.13) * (0.45 + 0.55 * Math.abs(Math.sin(s.t * 4 + phase)));
      drawStar(ctx, sx, sy, r, r * 0.28, 4, s.t * 0.8 + phase);
    }
  }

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
