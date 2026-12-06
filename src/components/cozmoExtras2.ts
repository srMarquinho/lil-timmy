// Extra animated expressions batch 2 for 1. Cozmo Glow (shark through mermaid)!
// Keeps electric cyan/navy palette & renders speaking equalizer bars when talking.

import { drawCheekLightningBolts, type CozmoGeom } from "./cozmoExtras.ts";
import type { FaceRenderState } from "./faceStyles.ts";

const DARK_PUPIL = "#0e1320";
const WHITE = "#ffffff";
const THINK_YELLOW = "#ffdc6e";
const SURPRISE_CORAL = "#ff7864";
const ANNOYED_ORANGE = "#ff8c5a";
const HEART_PINK = "#ff69a0";
const MINT_GREEN = "#5ee6a8";

function rrPath(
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

function drawStar(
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

function drawSpeakingBars(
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
    rrPath(ctx, cx + i * step - barW / 2, baseY - barH / 2, barW, barH, barW / 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSquircleEyes(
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
      rrPath(ctx, ex - eyeW / 2, ey - eyeH / 2, eyeW, eyeH, eyeW * 0.34);
      ctx.fill();
    }
  }
}

function drawHappyArcEyes(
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

const EXTRA_SET_2 = new Set<string>([
  "shark",
  "unicorn",
  "dog",
  "panda",
  "frog",
  "bee",
  "octopus",
  "cyberpunk",
  "matrix",
  "volcano",
  "disco",
  "snowman",
  "pumpkin",
  "samurai",
  "mermaid",
]);

export function drawCozmoExtra2(
  ctx: CanvasRenderingContext2D,
  s: FaceRenderState,
  g: CozmoGeom
): boolean {
  const exp = s.expression;
  if (!EXTRA_SET_2.has(exp)) return false;

  const { cx, minDim, eyeOffsetX, eyeW, eyeH } = g;
  const needsHeadroom = ["unicorn", "disco", "snowman", "samurai", "bee", "panda"].includes(exp);
  const cy = needsHeadroom ? s.height * 0.56 : s.height * 0.48;
  const lookDx = Math.sin(s.t * 1.2) * (eyeW * 0.07);
  const lookDy = Math.cos(s.t * 0.9) * (eyeH * 0.04);

  ctx.save();
  ctx.shadowColor = s.eyeColor;
  ctx.shadowBlur = Math.max(12, minDim * 0.06);

  if (exp === "shark") {
    // Focused shark eyes + slicing dorsal fin over ocean waves!
    drawSquircleEyes(ctx, cx, cy - eyeH * 0.06, eyeOffsetX, eyeW, eyeH * 0.88, s.eyeColor, s.blinking, lookDx, 0);

    const waveY = cy + eyeH * 0.78;
    const finX = cx + Math.sin(s.t * 2.1) * eyeOffsetX * 1.05;
    const dir = Math.cos(s.t * 2.1) >= 0 ? 1 : -1;

    ctx.fillStyle = s.eyeColor;
    ctx.beginPath();
    ctx.moveTo(finX - dir * eyeW * 0.35, waveY);
    ctx.quadraticCurveTo(finX + dir * eyeW * 0.1, waveY - eyeH * 0.48, finX + dir * eyeW * 0.25, waveY - eyeH * 0.52);
    ctx.quadraticCurveTo(finX + dir * eyeW * 0.08, waveY - eyeH * 0.18, finX + dir * eyeW * 0.24, waveY);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = WHITE;
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    for (let x = cx - eyeOffsetX * 1.5; x <= cx + eyeOffsetX * 1.5; x += 14) {
      const y = waveY + Math.sin(x * 0.08 + s.t * 5) * 6;
      if (x === cx - eyeOffsetX * 1.5) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  } else if (exp === "unicorn") {
    // Golden-pink spiraled unicorn horn + happy sparkly eyes!
    const hornBaseY = cy - eyeH * 0.45;
    const hw = eyeW * 0.42;
    const hh = eyeH * 0.95;
    ctx.fillStyle = THINK_YELLOW;
    ctx.shadowColor = HEART_PINK;
    ctx.beginPath();
    ctx.moveTo(cx - hw * 0.5, hornBaseY);
    ctx.lineTo(cx, hornBaseY - hh);
    ctx.lineTo(cx + hw * 0.5, hornBaseY);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = HEART_PINK;
    ctx.lineWidth = 4;
    for (const frac of [0.28, 0.54, 0.78]) {
      const y = hornBaseY - hh * frac;
      const w2 = hw * 0.5 * (1 - frac);
      ctx.beginPath();
      ctx.moveTo(cx - w2, y);
      ctx.lineTo(cx + w2, y - 4);
      ctx.stroke();
    }

    drawHappyArcEyes(ctx, cx, cy + eyeH * 0.06, eyeOffsetX, eyeW, eyeH, s.eyeColor);
    drawStar(ctx, cx - eyeOffsetX * 1.15, cy - eyeH * 0.5, 11, 3.5, 4, s.t * 3);
    drawStar(ctx, cx + eyeOffsetX * 1.15, cy - eyeH * 0.42, 11, 3.5, 4, -s.t * 3);
  } else if (exp === "dog") {
    // Floppy bouncing ears + cheerful eyes + wagging pink tongue!
    const flop = Math.sin(s.t * 5) * 0.14;
    for (const side of [-1, 1] as const) {
      ctx.save();
      ctx.translate(cx + side * (eyeOffsetX + eyeW * 0.62), cy - eyeH * 0.35);
      ctx.rotate(side * (0.28 + flop));
      ctx.fillStyle = s.eyeColor;
      rrPath(ctx, -eyeW * 0.25, 0, eyeW * 0.5, eyeH * 0.92, eyeW * 0.24);
      ctx.fill();
      ctx.restore();
    }
    drawSquircleEyes(ctx, cx, cy - eyeH * 0.05, eyeOffsetX * 0.9, eyeW * 0.95, eyeH * 0.98, s.eyeColor, s.blinking, lookDx, lookDy);

    if (!s.isSpeaking) {
      const wag = Math.sin(s.t * 10) * 5;
      ctx.fillStyle = HEART_PINK;
      ctx.shadowColor = HEART_PINK;
      rrPath(ctx, cx - eyeW * 0.2 + wag, cy + eyeH * 0.62, eyeW * 0.4, eyeH * 0.36, eyeW * 0.2);
      ctx.fill();
    }
  } else if (exp === "panda") {
    // Round panda ears + dark eye patches + glowing cyan eyes!
    ctx.fillStyle = WHITE;
    for (const side of [-1, 1] as const) {
      ctx.beginPath();
      ctx.arc(cx + side * (eyeOffsetX + eyeW * 0.3), cy - eyeH * 0.72, eyeW * 0.34, 0, Math.PI * 2);
      ctx.fill();
    }
    for (const side of [-1, 1] as const) {
      const ex = cx + side * eyeOffsetX;
      ctx.strokeStyle = WHITE;
      ctx.lineWidth = Math.max(5, eyeW * 0.1);
      ctx.beginPath();
      ctx.ellipse(ex, cy, eyeW * 0.62, eyeH * 0.56, side * -0.18, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = s.eyeColor;
      ctx.beginPath();
      ctx.arc(ex + lookDx * 0.5, cy + lookDy * 0.5, eyeW * 0.34, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (exp === "frog") {
    // Bulging frog eyes + wide grin + zipping pink frog tongue!
    for (const side of [-1, 1] as const) {
      const ex = cx + side * eyeOffsetX;
      ctx.fillStyle = MINT_GREEN;
      ctx.shadowColor = MINT_GREEN;
      ctx.beginPath();
      ctx.arc(ex, cy - eyeH * 0.15, eyeW * 0.54, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = DARK_PUPIL;
      rrPath(ctx, ex - eyeW * 0.28, cy - eyeH * 0.22, eyeW * 0.56, eyeH * 0.14, 6);
      ctx.fill();
    }

    if (!s.isSpeaking) {
      const my = cy + eyeH * 0.55;
      ctx.strokeStyle = MINT_GREEN;
      ctx.lineWidth = Math.max(5, eyeW * 0.09);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(cx, my - eyeH * 0.12, eyeOffsetX * 0.85, 0.1 * Math.PI, 0.9 * Math.PI);
      ctx.stroke();

      const tongueOut = Math.max(0, Math.sin(s.t * 3.5));
      if (tongueOut > 0.25) {
        const len = eyeH * 0.45 * tongueOut;
        ctx.strokeStyle = HEART_PINK;
        ctx.lineWidth = Math.max(6, eyeW * 0.12);
        ctx.beginPath();
        ctx.moveTo(cx, my + eyeH * 0.14);
        ctx.lineTo(cx + eyeW * 0.35 * tongueOut, my + eyeH * 0.14 + len);
        ctx.stroke();
      }
    }
  } else if (exp === "bee") {
    // Bouncy antennae + fluttering wings + happy buzzing eyes!
    const buzz = Math.sin(s.t * 28) * 3;
    const flap = Math.sin(s.t * 32) * 0.25;
    for (const side of [-1, 1] as const) {
      // Antenna
      ctx.strokeStyle = THINK_YELLOW;
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx + side * eyeOffsetX * 0.45, cy - eyeH * 0.45);
      ctx.quadraticCurveTo(cx + side * eyeOffsetX * 0.7, cy - eyeH * 0.85, cx + side * eyeOffsetX * 0.85, cy - eyeH * 0.8 + buzz);
      ctx.stroke();
      ctx.fillStyle = THINK_YELLOW;
      ctx.beginPath();
      ctx.arc(cx + side * eyeOffsetX * 0.85, cy - eyeH * 0.8 + buzz, 8, 0, Math.PI * 2);
      ctx.fill();

      // Fluttering wing
      ctx.save();
      ctx.translate(cx + side * (eyeOffsetX + eyeW * 0.68), cy);
      ctx.rotate(side * flap);
      ctx.fillStyle = WHITE;
      ctx.globalAlpha = 0.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, eyeW * 0.34, eyeH * 0.5, side * 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawHappyArcEyes(ctx, cx, cy + buzz * 0.5, eyeOffsetX, eyeW, eyeH, THINK_YELLOW);
  } else if (exp === "octopus") {
    // Curious eyes + 6 wiggling glowing tentacles at the bottom!
    drawSquircleEyes(ctx, cx, cy - eyeH * 0.12, eyeOffsetX, eyeW * 0.96, eyeH * 0.96, s.eyeColor, s.blinking, lookDx, lookDy);

    ctx.strokeStyle = HEART_PINK;
    ctx.shadowColor = HEART_PINK;
    ctx.lineWidth = Math.max(6, eyeW * 0.12);
    ctx.lineCap = "round";
    for (let i = 0; i < 6; i++) {
      const tx = cx + (i - 2.5) * (eyeW * 0.55);
      const ty = cy + eyeH * 0.55;
      const wave = Math.sin(s.t * 4.5 + i * 1.1) * 18;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.quadraticCurveTo(tx + wave, ty + eyeH * 0.35, tx - wave * 0.8, ty + eyeH * 0.68);
      ctx.stroke();
    }
  } else if (exp === "cyberpunk") {
    // Left eye cyan squircle, right eye rotating coral/cyan robot targeting reticle!
    drawSquircleEyes(ctx, cx - eyeOffsetX, cy, 0, eyeW * 1.05, eyeH * 0.9, s.eyeColor, s.blinking, lookDx, 0);

    const rx = cx + eyeOffsetX;
    const rr = eyeW * 0.56;
    ctx.strokeStyle = SURPRISE_CORAL;
    ctx.shadowColor = SURPRISE_CORAL;
    ctx.lineWidth = Math.max(4, eyeW * 0.08);
    ctx.beginPath();
    ctx.arc(rx, cy, rr, 0, Math.PI * 2);
    ctx.stroke();

    // Rotating lock-on brackets
    for (let i = 0; i < 4; i++) {
      const a = s.t * 2.2 + (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.arc(rx, cy, rr * 0.68, a, a + 0.6);
      ctx.stroke();
    }
    ctx.fillStyle = SURPRISE_CORAL;
    ctx.beginPath();
    ctx.arc(rx, cy, rr * 0.18, 0, Math.PI * 2);
    ctx.fill();
  } else if (exp === "matrix") {
    // Falling columns of glowing code behind digital eyes!
    ctx.save();
    ctx.fillStyle = MINT_GREEN;
    ctx.shadowColor = MINT_GREEN;
    ctx.font = "bold 16px monospace";
    const glyphs = "01アイウXYZ79";
    for (let c = 0; c < 10; c++) {
      const gx = (s.width / 10) * (c + 0.5);
      const speed = 110 + (c % 3) * 45;
      for (let r = 0; r < 5; r++) {
        const gy = ((s.t * speed + r * 65 + c * 40) % Math.max(200, s.height));
        ctx.globalAlpha = 0.25 + (r / 5) * 0.55;
        ctx.fillText(glyphs[(c + r + Math.floor(s.t * 4)) % glyphs.length], gx, gy);
      }
    }
    ctx.restore();
    drawSquircleEyes(ctx, cx, cy, eyeOffsetX, eyeW, eyeH * 0.88, MINT_GREEN, s.blinking, lookDx, lookDy);
  } else if (exp === "volcano") {
    // Intense eyes + bubbling molten coral/yellow lava & rising embers at the bottom!
    drawSquircleEyes(ctx, cx, cy - eyeH * 0.1, eyeOffsetX, eyeW * 1.05, eyeH * 0.85, ANNOYED_ORANGE, s.blinking, 0, 0);

    const lavaY = cy + eyeH * 0.72;
    ctx.fillStyle = SURPRISE_CORAL;
    ctx.shadowColor = SURPRISE_CORAL;
    ctx.beginPath();
    ctx.ellipse(cx, lavaY + 14, eyeOffsetX * 1.5, eyeH * 0.28, 0, Math.PI, Math.PI * 2);
    ctx.fill();

    for (let i = 0; i < 6; i++) {
      const ep = (s.t * 1.3 + i * 0.18) % 1;
      const ex = cx + (i - 2.5) * eyeW * 0.45 + Math.sin(s.t * 5 + i) * 10;
      const ey = lavaY - ep * eyeH * 0.7;
      ctx.fillStyle = i % 2 === 0 ? THINK_YELLOW : SURPRISE_CORAL;
      ctx.globalAlpha = 1 - ep;
      ctx.beginPath();
      ctx.arc(ex, ey, Math.max(4, eyeW * 0.08), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (exp === "disco") {
    // Spinning sparkling disco ball + rotating colored spotlight beams!
    const bx = cx;
    const by = cy - eyeH * 0.82;
    const br = Math.max(22, eyeW * 0.42);
    const beamColors = [s.eyeColor, HEART_PINK, THINK_YELLOW, MINT_GREEN];
    for (let i = 0; i < 4; i++) {
      const a = Math.sin(s.t * 2.5 + i * 1.4) * 0.9;
      ctx.save();
      ctx.strokeStyle = beamColors[i];
      ctx.globalAlpha = 0.25;
      ctx.lineWidth = Math.max(12, eyeW * 0.22);
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.sin(a) * s.width * 0.6, by + s.height * 0.7);
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = WHITE;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = s.eyeColor;
    ctx.lineWidth = 2;
    ctx.stroke();
    drawHappyArcEyes(ctx, cx, cy + eyeH * 0.1, eyeOffsetX, eyeW, eyeH, s.eyeColor);
  } else if (exp === "snowman") {
    // Cozy top hat + happy eyes + bright orange carrot nose!
    const hatY = cy - eyeH * 0.56;
    ctx.fillStyle = s.eyeColor;
    rrPath(ctx, cx - eyeW * 1.15, hatY - 6, eyeW * 2.3, 12, 6);
    ctx.fill();
    rrPath(ctx, cx - eyeW * 0.72, hatY - eyeH * 0.78, eyeW * 1.44, eyeH * 0.78, 8);
    ctx.fill();
    ctx.fillStyle = SURPRISE_CORAL;
    ctx.fillRect(cx - eyeW * 0.72, hatY - 18, eyeW * 1.44, 10);

    drawHappyArcEyes(ctx, cx, cy, eyeOffsetX, eyeW * 0.95, eyeH * 0.95, WHITE);

    // Carrot nose
    ctx.fillStyle = ANNOYED_ORANGE;
    ctx.beginPath();
    ctx.moveTo(cx, cy + eyeH * 0.2);
    ctx.lineTo(cx, cy + eyeH * 0.44);
    ctx.lineTo(cx + eyeW * 0.58, cy + eyeH * 0.34);
    ctx.closePath();
    ctx.fill();
  } else if (exp === "pumpkin") {
    // Flickering triangular jack-o'-lantern eyes + jagged pumpkin grin!
    const flicker = 0.85 + 0.15 * Math.sin(s.t * 16);
    ctx.fillStyle = ANNOYED_ORANGE;
    ctx.shadowColor = ANNOYED_ORANGE;
    ctx.globalAlpha = flicker;
    for (const side of [-1, 1] as const) {
      const ex = cx + side * eyeOffsetX;
      ctx.beginPath();
      ctx.moveTo(ex, cy - eyeH * 0.42);
      ctx.lineTo(ex - eyeW * 0.46, cy + eyeH * 0.25);
      ctx.lineTo(ex + eyeW * 0.46, cy + eyeH * 0.25);
      ctx.closePath();
      ctx.fill();
    }
    if (!s.isSpeaking) {
      ctx.strokeStyle = ANNOYED_ORANGE;
      ctx.lineWidth = Math.max(6, eyeW * 0.11);
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(cx - eyeOffsetX * 0.9, cy + eyeH * 0.62);
      ctx.lineTo(cx - eyeOffsetX * 0.45, cy + eyeH * 0.8);
      ctx.lineTo(cx, cy + eyeH * 0.64);
      ctx.lineTo(cx + eyeOffsetX * 0.45, cy + eyeH * 0.8);
      ctx.lineTo(cx + eyeOffsetX * 0.9, cy + eyeH * 0.62);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } else if (exp === "samurai") {
    // Samurai kabuto helmet + golden crescent crest + fierce angled eyes!
    const helmY = cy - eyeH * 0.56;
    ctx.strokeStyle = s.eyeColor;
    ctx.lineWidth = Math.max(6, eyeW * 0.11);
    ctx.beginPath();
    ctx.arc(cx, helmY + eyeH * 0.12, eyeOffsetX + eyeW * 0.72, Math.PI, 0);
    ctx.stroke();

    // Golden crescent moon crest
    ctx.fillStyle = THINK_YELLOW;
    ctx.shadowColor = THINK_YELLOW;
    ctx.beginPath();
    ctx.moveTo(cx - eyeW * 0.55, helmY - eyeH * 0.56);
    ctx.quadraticCurveTo(cx, helmY - eyeH * 0.08, cx + eyeW * 0.55, helmY - eyeH * 0.56);
    ctx.quadraticCurveTo(cx, helmY - eyeH * 0.25, cx - eyeW * 0.55, helmY - eyeH * 0.56);
    ctx.fill();

    drawSquircleEyes(ctx, cx, cy, eyeOffsetX, eyeW * 1.05, eyeH * 0.64, s.eyeColor, s.blinking, lookDx, 0);
  } else if (exp === "mermaid") {
    // Dreamy eyes + glowing starfish hairpin + rising ocean bubbles!
    drawSquircleEyes(ctx, cx, cy - eyeH * 0.04, eyeOffsetX, eyeW, eyeH, s.eyeColor, s.blinking, lookDx, lookDy);

    // Starfish hairpin
    ctx.fillStyle = HEART_PINK;
    ctx.shadowColor = HEART_PINK;
    drawStar(ctx, cx + eyeOffsetX + eyeW * 0.46, cy - eyeH * 0.54, eyeW * 0.26, eyeW * 0.11, 5, 0.3);

    // Cheek lightning bolts + bubbles
    drawCheekLightningBolts(ctx, cx, cy + eyeH * 0.46, eyeOffsetX + eyeW * 0.4, 16);

    ctx.strokeStyle = WHITE;
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 5; i++) {
      const bp = (s.t * 0.7 + i * 0.2) % 1;
      const bx = cx + (i - 2) * eyeW * 0.75 + Math.sin(s.t * 3 + i) * 10;
      const by = s.height * (0.9 - bp * 0.8);
      ctx.globalAlpha = Math.sin(bp * Math.PI) * 0.75;
      ctx.beginPath();
      ctx.arc(bx, by, 6 + (i % 3) * 4, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  if (s.isSpeaking) {
    drawSpeakingBars(ctx, cx, cy + eyeH * 0.92, eyeW, eyeH, s.eyeColor, s.t);
  }
  ctx.restore();
  return true;
}
