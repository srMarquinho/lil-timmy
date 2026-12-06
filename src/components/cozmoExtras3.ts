// Extra animated expressions batch 3 for 1. Cozmo Glow (fox through trophy = 100 faces!!).
// Keeps electric cyan/navy palette & renders speaking equalizer bars when talking.

import type { CozmoGeom } from "./cozmoExtras.ts";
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

function drawSpiral(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  maxR: number,
  angleOffset: number,
  lineWidth: number
): void {
  ctx.lineWidth = lineWidth;
  ctx.lineCap = "round";
  ctx.beginPath();
  const turns = 2.6;
  const steps = 36;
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

const EXTRA_SET_3 = new Set<string>([
  "fox",
  "owl",
  "bunny",
  "lion",
  "penguin",
  "butterfly",
  "spider",
  "mummy",
  "pharaoh",
  "viking",
  "dj",
  "scientist",
  "basketball",
  "skateboard",
  "birthday",
  "pizza",
  "ice_cream",
  "galaxy",
  "black_hole",
  "trophy",
]);

export function drawCozmoExtra3(
  ctx: CanvasRenderingContext2D,
  s: FaceRenderState,
  g: CozmoGeom
): boolean {
  const exp = s.expression;
  if (!EXTRA_SET_3.has(exp)) return false;

  const { cx, minDim, eyeOffsetX, eyeW, eyeH } = g;
  const needsHeadroom = ["bunny", "pharaoh", "viking", "fox", "lion", "trophy"].includes(exp);
  const cy = needsHeadroom ? s.height * 0.56 : s.height * 0.48;
  const lookDx = Math.sin(s.t * 1.2) * (eyeW * 0.07);
  const lookDy = Math.cos(s.t * 0.9) * (eyeH * 0.04);

  ctx.save();
  ctx.shadowColor = s.eyeColor;
  ctx.shadowBlur = Math.max(12, minDim * 0.06);

  if (exp === "fox") {
    // Pointy glowing orange & white fox ears + sly eyes + cute nose!
    for (const side of [-1, 1] as const) {
      const ex = cx + side * eyeOffsetX;
      ctx.fillStyle = ANNOYED_ORANGE;
      ctx.shadowColor = ANNOYED_ORANGE;
      ctx.beginPath();
      ctx.moveTo(ex - side * eyeW * 0.35, cy - eyeH * 0.48);
      ctx.lineTo(ex + side * eyeW * 0.35, cy - eyeH * 1.15);
      ctx.lineTo(ex + side * eyeW * 0.55, cy - eyeH * 0.42);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = WHITE;
      ctx.beginPath();
      ctx.moveTo(ex - side * eyeW * 0.16, cy - eyeH * 0.5);
      ctx.lineTo(ex + side * eyeW * 0.28, cy - eyeH * 0.92);
      ctx.lineTo(ex + side * eyeW * 0.38, cy - eyeH * 0.46);
      ctx.closePath();
      ctx.fill();
    }
    drawSquircleEyes(ctx, cx, cy, eyeOffsetX, eyeW, eyeH * 0.72, ANNOYED_ORANGE, s.blinking, lookDx, 0);
    ctx.fillStyle = DARK_PUPIL;
    ctx.beginPath();
    ctx.arc(cx, cy + eyeH * 0.45, Math.max(8, eyeW * 0.14), 0, Math.PI * 2);
    ctx.fill();
  } else if (exp === "owl") {
    // Giant concentric wise owl eyes + ear tufts + golden diamond beak!
    for (const side of [-1, 1] as const) {
      const ex = cx + side * eyeOffsetX;
      ctx.strokeStyle = THINK_YELLOW;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(ex - side * eyeW * 0.25, cy - eyeH * 0.55);
      ctx.lineTo(ex + side * eyeW * 0.45, cy - eyeH * 0.85);
      ctx.stroke();

      ctx.fillStyle = THINK_YELLOW;
      ctx.shadowColor = THINK_YELLOW;
      ctx.beginPath();
      ctx.arc(ex, cy, eyeW * 0.58, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = DARK_PUPIL;
      ctx.beginPath();
      ctx.arc(ex + lookDx * 0.6, cy + lookDy * 0.6, eyeW * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = WHITE;
      ctx.beginPath();
      ctx.arc(ex + lookDx * 0.6 - 7, cy + lookDy * 0.6 - 7, eyeW * 0.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = ANNOYED_ORANGE;
    ctx.beginPath();
    ctx.moveTo(cx, cy + eyeH * 0.12);
    ctx.lineTo(cx + eyeW * 0.18, cy + eyeH * 0.32);
    ctx.lineTo(cx, cy + eyeH * 0.52);
    ctx.lineTo(cx - eyeW * 0.18, cy + eyeH * 0.32);
    ctx.closePath();
    ctx.fill();
  } else if (exp === "bunny") {
    // Tall bobbing bunny ears + sweet eyes + twitching pink nose!
    for (const side of [-1, 1] as const) {
      const wiggle = Math.sin(s.t * 4.5 + side) * 0.12;
      ctx.save();
      ctx.translate(cx + side * eyeOffsetX * 0.72, cy - eyeH * 0.48);
      ctx.rotate(side * 0.16 + wiggle);
      ctx.fillStyle = WHITE;
      rrPath(ctx, -eyeW * 0.24, -eyeH * 0.95, eyeW * 0.48, eyeH * 0.95, eyeW * 0.24);
      ctx.fill();
      ctx.fillStyle = HEART_PINK;
      rrPath(ctx, -eyeW * 0.12, -eyeH * 0.8, eyeW * 0.24, eyeH * 0.66, eyeW * 0.12);
      ctx.fill();
      ctx.restore();
    }
    drawSquircleEyes(ctx, cx, cy, eyeOffsetX, eyeW, eyeH, s.eyeColor, s.blinking, lookDx, lookDy);
    ctx.fillStyle = HEART_PINK;
    ctx.beginPath();
    ctx.ellipse(cx, cy + eyeH * 0.45 + Math.sin(s.t * 14) * 2, eyeW * 0.16, eyeH * 0.1, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (exp === "lion") {
    // Big radiating golden-orange sunburst lion mane + proud eyes!
    ctx.fillStyle = ANNOYED_ORANGE;
    ctx.shadowColor = ANNOYED_ORANGE;
    drawStar(ctx, cx, cy, eyeOffsetX + eyeW * 0.95, eyeOffsetX + eyeW * 0.68, 16, s.t * 0.4);
    ctx.fillStyle = s.bgColor;
    ctx.beginPath();
    ctx.ellipse(cx, cy, eyeOffsetX + eyeW * 0.55, eyeH * 0.88, 0, 0, Math.PI * 2);
    ctx.fill();
    drawSquircleEyes(ctx, cx, cy, eyeOffsetX * 0.88, eyeW * 0.92, eyeH * 0.86, THINK_YELLOW, s.blinking, lookDx, 0);
  } else if (exp === "penguin") {
    // Cute happy eyes + golden beak + flapping flippers!
    const flap = Math.sin(s.t * 8) * 0.3;
    ctx.fillStyle = s.eyeColor;
    for (const side of [-1, 1] as const) {
      ctx.save();
      ctx.translate(cx + side * (eyeOffsetX + eyeW * 0.65), cy + eyeH * 0.2);
      ctx.rotate(side * (0.4 + flap));
      rrPath(ctx, -eyeW * 0.18, 0, eyeW * 0.36, eyeH * 0.72, eyeW * 0.18);
      ctx.fill();
      ctx.restore();
    }
    drawHappyArcEyes(ctx, cx, cy - eyeH * 0.05, eyeOffsetX * 0.9, eyeW, eyeH, WHITE);
    ctx.fillStyle = THINK_YELLOW;
    ctx.beginPath();
    ctx.moveTo(cx - eyeW * 0.28, cy + eyeH * 0.26);
    ctx.lineTo(cx + eyeW * 0.28, cy + eyeH * 0.26);
    ctx.lineTo(cx, cy + eyeH * 0.56);
    ctx.closePath();
    ctx.fill();
  } else if (exp === "butterfly") {
    // Big shimmering cyan & pink butterfly wings flapping gracefully + dreamy eyes!
    const flapScale = 0.65 + 0.35 * Math.abs(Math.sin(s.t * 4.5));
    for (const side of [-1, 1] as const) {
      ctx.save();
      ctx.translate(cx + side * (eyeOffsetX + eyeW * 0.45), cy);
      ctx.scale(flapScale, 1);
      ctx.fillStyle = HEART_PINK;
      ctx.shadowColor = HEART_PINK;
      ctx.globalAlpha = 0.75;
      ctx.beginPath();
      ctx.ellipse(side * eyeW * 0.45, -eyeH * 0.28, eyeW * 0.56, eyeH * 0.5, side * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = s.eyeColor;
      ctx.beginPath();
      ctx.ellipse(side * eyeW * 0.35, eyeH * 0.32, eyeW * 0.42, eyeH * 0.38, side * -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    drawHappyArcEyes(ctx, cx, cy, eyeOffsetX * 0.88, eyeW * 0.92, eyeH * 0.92, WHITE);
  } else if (exp === "spider") {
    // Dangling silk thread + 6 goofy glowing spider eyes!
    ctx.strokeStyle = WHITE;
    ctx.globalAlpha = 0.6;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx, 0);
    ctx.lineTo(cx, cy - eyeH * 0.6);
    ctx.stroke();
    ctx.globalAlpha = 1;

    drawSquircleEyes(ctx, cx, cy, eyeOffsetX * 0.85, eyeW * 0.82, eyeH * 0.85, s.eyeColor, s.blinking, lookDx, lookDy);
    ctx.fillStyle = WHITE;
    for (const [ox, oy, r] of [
      [-eyeOffsetX * 0.25, -eyeH * 0.34, eyeW * 0.16],
      [eyeOffsetX * 0.25, -eyeH * 0.34, eyeW * 0.16],
      [-eyeOffsetX * 1.48, eyeH * 0.12, eyeW * 0.14],
      [eyeOffsetX * 1.48, eyeH * 0.12, eyeW * 0.14],
    ] as const) {
      ctx.beginPath();
      ctx.arc(cx + ox + lookDx * 0.5, cy + oy + lookDy * 0.5, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (exp === "mummy") {
    // Glowing eyes peeking through criss-crossing white mummy wraps!
    drawSquircleEyes(ctx, cx, cy, eyeOffsetX, eyeW, eyeH * 0.78, s.eyeColor, s.blinking, lookDx, 0);
    ctx.strokeStyle = WHITE;
    ctx.globalAlpha = 0.78;
    ctx.lineWidth = Math.max(10, eyeH * 0.18);
    ctx.lineCap = "round";
    for (const [y1, y2] of [
      [cy - eyeH * 0.7, cy - eyeH * 0.4],
      [cy + eyeH * 0.42, cy + eyeH * 0.72],
      [cy + eyeH * 0.82, cy + eyeH * 0.52],
    ] as const) {
      ctx.beginPath();
      ctx.moveTo(cx - eyeOffsetX * 1.6, y1);
      ctx.lineTo(cx + eyeOffsetX * 1.6, y2);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  } else if (exp === "pharaoh") {
    // Striped Egyptian pharaoh headdress + golden top emblem!
    const topY = cy - eyeH * 0.92;
    ctx.strokeStyle = THINK_YELLOW;
    ctx.lineWidth = Math.max(6, eyeW * 0.1);
    ctx.beginPath();
    ctx.moveTo(cx - eyeOffsetX * 1.45, cy + eyeH * 0.45);
    ctx.lineTo(cx - eyeOffsetX * 1.05, topY);
    ctx.lineTo(cx + eyeOffsetX * 1.05, topY);
    ctx.lineTo(cx + eyeOffsetX * 1.45, cy + eyeH * 0.45);
    ctx.stroke();

    ctx.fillStyle = THINK_YELLOW;
    ctx.beginPath();
    ctx.arc(cx, topY + 6, Math.max(10, eyeW * 0.18), 0, Math.PI * 2);
    ctx.fill();

    drawSquircleEyes(ctx, cx, cy, eyeOffsetX, eyeW * 0.98, eyeH * 0.78, s.eyeColor, s.blinking, lookDx, 0);
  } else if (exp === "viking") {
    // Glowing Viking helmet with curved bright white horns!
    const helmY = cy - eyeH * 0.52;
    ctx.strokeStyle = s.eyeColor;
    ctx.lineWidth = Math.max(6, eyeW * 0.11);
    ctx.beginPath();
    ctx.arc(cx, helmY + 12, eyeOffsetX + eyeW * 0.65, Math.PI, 0);
    ctx.stroke();

    ctx.fillStyle = WHITE;
    for (const side of [-1, 1] as const) {
      const hx = cx + side * (eyeOffsetX + eyeW * 0.48);
      ctx.beginPath();
      ctx.moveTo(hx - side * 12, helmY - 12);
      ctx.quadraticCurveTo(hx + side * eyeW * 0.7, helmY - eyeH * 0.25, hx + side * eyeW * 0.55, helmY - eyeH * 0.85);
      ctx.quadraticCurveTo(hx + side * eyeW * 0.28, helmY - eyeH * 0.25, hx + side * 10, helmY + 8);
      ctx.closePath();
      ctx.fill();
    }
    drawSquircleEyes(ctx, cx, cy, eyeOffsetX, eyeW, eyeH * 0.74, s.eyeColor, s.blinking, lookDx, 0);
  } else if (exp === "dj") {
    // Neon DJ headphones + cool eyes + 9-bar bouncing music equalizer!
    const archR = eyeOffsetX + eyeW * 0.76;
    ctx.strokeStyle = HEART_PINK;
    ctx.shadowColor = HEART_PINK;
    ctx.lineWidth = Math.max(7, eyeW * 0.13);
    ctx.beginPath();
    ctx.arc(cx, cy - eyeH * 0.08, archR, Math.PI * 1.05, Math.PI * 1.95);
    ctx.stroke();
    ctx.fillStyle = HEART_PINK;
    for (const side of [-1, 1] as const) {
      rrPath(ctx, cx + side * archR - eyeW * 0.18, cy - eyeH * 0.4, eyeW * 0.36, eyeH * 0.68, 12);
      ctx.fill();
    }
    drawHappyArcEyes(ctx, cx, cy - eyeH * 0.12, eyeOffsetX, eyeW * 0.95, eyeH * 0.9, s.eyeColor);

    if (!s.isSpeaking) {
      const eqColors = [s.eyeColor, MINT_GREEN, THINK_YELLOW, HEART_PINK];
      for (let i = -4; i <= 4; i++) {
        const bh = Math.max(10, eyeH * (0.14 + Math.abs(Math.sin(s.t * 11 + i * 0.8)) * 0.34));
        ctx.fillStyle = eqColors[Math.abs(i) % eqColors.length];
        rrPath(ctx, cx + i * (eyeW * 0.34) - 6, cy + eyeH * 0.82 - bh / 2, 12, bh, 6);
        ctx.fill();
      }
    }
  } else if (exp === "scientist") {
    // Glowing scientist goggles + bubbling potion flask!
    ctx.strokeStyle = WHITE;
    ctx.lineWidth = Math.max(5, eyeW * 0.09);
    ctx.beginPath();
    ctx.moveTo(cx - eyeOffsetX + eyeW * 0.5, cy);
    ctx.lineTo(cx + eyeOffsetX - eyeW * 0.5, cy);
    ctx.stroke();

    for (const side of [-1, 1] as const) {
      const ex = cx + side * eyeOffsetX;
      ctx.strokeStyle = WHITE;
      ctx.lineWidth = Math.max(6, eyeW * 0.11);
      ctx.beginPath();
      ctx.arc(ex, cy, eyeW * 0.62, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = MINT_GREEN;
      ctx.shadowColor = MINT_GREEN;
      ctx.beginPath();
      ctx.arc(ex + lookDx * 0.5, cy + lookDy * 0.5, eyeW * 0.36, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bubbling green sparks
    ctx.fillStyle = MINT_GREEN;
    for (let i = 0; i < 4; i++) {
      const bp = (s.t * 1.1 + i * 0.25) % 1;
      const bx = cx + (i - 1.5) * 26 + Math.sin(s.t * 5 + i) * 6;
      const by = cy + eyeH * 0.8 - bp * eyeH * 0.5;
      ctx.globalAlpha = 1 - bp;
      ctx.beginPath();
      ctx.arc(bx, by, 5 + (i % 2) * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (exp === "basketball") {
    // Sporty eyes watching an orange basketball bouncing at the bottom!
    const bx = cx + Math.sin(s.t * 2.4) * eyeOffsetX * 0.85;
    const by = cy + eyeH * 0.88 - Math.abs(Math.sin(s.t * 5.2)) * (eyeH * 0.42);
    drawSquircleEyes(ctx, cx, cy - eyeH * 0.08, eyeOffsetX, eyeW * 1.04, eyeH * 1.04, s.eyeColor, s.blinking, Math.sin(s.t * 2.4) * eyeW * 0.2, eyeH * 0.08);

    const br = Math.max(18, eyeW * 0.34);
    ctx.fillStyle = ANNOYED_ORANGE;
    ctx.shadowColor = ANNOYED_ORANGE;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = DARK_PUPIL;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bx - br, by);
    ctx.lineTo(bx + br, by);
    ctx.moveTo(bx, by - br);
    ctx.lineTo(bx, by + br);
    ctx.stroke();
  } else if (exp === "skateboard") {
    // Cool eyes + backwards skater cap + speed streaks!
    const capY = cy - eyeH * 0.56;
    ctx.fillStyle = SURPRISE_CORAL;
    ctx.shadowColor = SURPRISE_CORAL;
    ctx.beginPath();
    ctx.arc(cx, capY, eyeW * 1.15, Math.PI, 0);
    ctx.fill();
    rrPath(ctx, cx + eyeW * 0.6, capY - 12, eyeW * 0.85, 14, 7);
    ctx.fill();

    drawSquircleEyes(ctx, cx, cy, eyeOffsetX, eyeW, eyeH * 0.88, s.eyeColor, s.blinking, lookDx, 0);
  } else if (exp === "birthday") {
    // Happy ^ ^ eyes + glowing birthday cake with 3 flickering candles!
    drawHappyArcEyes(ctx, cx, cy - eyeH * 0.14, eyeOffsetX, eyeW, eyeH * 0.9, s.eyeColor);

    if (!s.isSpeaking) {
      const cw = eyeW * 1.5;
      const ch = eyeH * 0.42;
      const cyCake = cy + eyeH * 0.56;
      ctx.fillStyle = HEART_PINK;
      ctx.shadowColor = HEART_PINK;
      rrPath(ctx, cx - cw / 2, cyCake, cw, ch, 10);
      ctx.fill();
      ctx.fillStyle = WHITE;
      rrPath(ctx, cx - cw / 2, cyCake, cw, 12, 6);
      ctx.fill();

      for (const ox of [-cw * 0.28, 0, cw * 0.28]) {
        ctx.fillStyle = s.eyeColor;
        ctx.fillRect(cx + ox - 3, cyCake - 18, 6, 18);
        ctx.fillStyle = Math.sin(s.t * 18 + ox) > 0 ? THINK_YELLOW : SURPRISE_CORAL;
        ctx.beginPath();
        ctx.arc(cx + ox, cyCake - 24, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (exp === "pizza") {
    // Happy eyes + glowing cheesy pizza slice with pepperoni!
    drawHappyArcEyes(ctx, cx, cy - eyeH * 0.16, eyeOffsetX, eyeW, eyeH * 0.9, s.eyeColor);
    if (!s.isSpeaking) {
      const py = cy + eyeH * 0.42 + Math.sin(s.t * 4) * 4;
      const pw = eyeW * 0.95;
      const ph = eyeH * 0.62;
      ctx.fillStyle = THINK_YELLOW;
      ctx.beginPath();
      ctx.moveTo(cx - pw * 0.5, py);
      ctx.lineTo(cx + pw * 0.5, py);
      ctx.lineTo(cx, py + ph);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = ANNOYED_ORANGE;
      rrPath(ctx, cx - pw * 0.52, py - 8, pw * 1.04, 12, 6);
      ctx.fill();
      ctx.fillStyle = SURPRISE_CORAL;
      for (const [px, qy] of [
        [-10, 14],
        [10, 18],
        [0, 32],
      ] as const) {
        ctx.beginPath();
        ctx.arc(cx + px, py + qy, 5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (exp === "ice_cream") {
    // Happy eyes + swirling glowing ice cream cone!
    drawHappyArcEyes(ctx, cx, cy - eyeH * 0.16, eyeOffsetX, eyeW, eyeH * 0.9, s.eyeColor);
    if (!s.isSpeaking) {
      const iy = cy + eyeH * 0.56 + Math.sin(s.t * 4) * 4;
      ctx.fillStyle = ANNOYED_ORANGE;
      ctx.beginPath();
      ctx.moveTo(cx - eyeW * 0.34, iy);
      ctx.lineTo(cx + eyeW * 0.34, iy);
      ctx.lineTo(cx, iy + eyeH * 0.52);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = HEART_PINK;
      ctx.beginPath();
      ctx.arc(cx, iy - 4, eyeW * 0.36, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = WHITE;
      ctx.beginPath();
      ctx.arc(cx, iy - eyeH * 0.24, eyeW * 0.24, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (exp === "galaxy") {
    // Cosmic glowing spiral-galaxy eyes + twinkling nebula stars!
    for (const side of [-1, 1] as const) {
      const ex = cx + side * eyeOffsetX;
      ctx.strokeStyle = side === -1 ? s.eyeColor : HEART_PINK;
      drawSpiral(ctx, ex, cy, eyeW * 0.52, s.t * 2.2 * side, Math.max(4, eyeW * 0.08));
      ctx.fillStyle = WHITE;
      ctx.beginPath();
      ctx.arc(ex, cy, eyeW * 0.12, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 6; i++) {
      const sx = cx + Math.cos(i * 1.1 + s.t * 0.4) * (eyeOffsetX + eyeW * 0.9);
      const sy = cy + Math.sin(i * 1.7 + s.t * 0.4) * (eyeH * 0.8);
      ctx.fillStyle = i % 2 === 0 ? THINK_YELLOW : WHITE;
      drawStar(ctx, sx, sy, 6 + (i % 2) * 3, 2, 4, s.t + i);
    }
  } else if (exp === "black_hole") {
    // Glowing cyan accretion-disk vortex rings pulling stars inward!
    for (const side of [-1, 1] as const) {
      const ex = cx + side * eyeOffsetX;
      ctx.strokeStyle = s.eyeColor;
      ctx.lineWidth = Math.max(5, eyeW * 0.09);
      ctx.beginPath();
      ctx.ellipse(ex, cy, eyeW * 0.68, eyeH * 0.24, side * -0.25, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = DARK_PUPIL;
      ctx.beginPath();
      ctx.arc(ex, cy, eyeW * 0.34, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = THINK_YELLOW;
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  } else if (exp === "trophy") {
    // Face #100!! Gleaming golden 100 Trophy Cup + starry eyes + victory sparkles!
    drawHappyArcEyes(ctx, cx, cy - eyeH * 0.16, eyeOffsetX * 1.12, eyeW * 0.95, eyeH * 0.9, s.eyeColor);

    const ty = cy + eyeH * 0.48 + Math.sin(s.t * 4) * 3;
    const tw = eyeW * 1.05;
    const th = eyeH * 0.62;
    ctx.fillStyle = THINK_YELLOW;
    ctx.shadowColor = THINK_YELLOW;
    ctx.beginPath();
    ctx.moveTo(cx - tw * 0.46, ty - th * 0.4);
    ctx.lineTo(cx + tw * 0.46, ty - th * 0.4);
    ctx.quadraticCurveTo(cx + tw * 0.35, ty + th * 0.28, cx, ty + th * 0.28);
    ctx.quadraticCurveTo(cx - tw * 0.35, ty + th * 0.28, cx - tw * 0.46, ty - th * 0.4);
    ctx.closePath();
    ctx.fill();

    // Handles, stem, base
    ctx.strokeStyle = THINK_YELLOW;
    ctx.lineWidth = 5;
    for (const side of [-1, 1] as const) {
      ctx.beginPath();
      ctx.arc(cx + side * tw * 0.46, ty - th * 0.16, tw * 0.16, -Math.PI * 0.5, Math.PI * 0.5, side === -1);
      ctx.stroke();
    }
    ctx.fillRect(cx - 5, ty + th * 0.26, 10, th * 0.22);
    rrPath(ctx, cx - tw * 0.3, ty + th * 0.45, tw * 0.6, 10, 5);
    ctx.fill();

    // "100" badge & victory stars
    ctx.fillStyle = DARK_PUPIL;
    ctx.font = `900 ${Math.max(13, Math.round(tw * 0.26))}px system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("100", cx, ty - th * 0.08);

    ctx.fillStyle = WHITE;
    drawStar(ctx, cx - eyeOffsetX * 1.2, cy - eyeH * 0.55, 11, 3.5, 4, s.t * 3);
    drawStar(ctx, cx + eyeOffsetX * 1.2, cy - eyeH * 0.55, 11, 3.5, 4, -s.t * 3);
  }

  if (s.isSpeaking) {
    drawSpeakingBars(ctx, cx, cy + eyeH * 0.92, eyeW, eyeH, s.eyeColor, s.t);
  }
  ctx.restore();
  return true;
}
