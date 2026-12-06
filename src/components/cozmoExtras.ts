// Extra animated expressions for 1. Cozmo Glow (astronaut through karate)!
// Every expression keeps the electric cyan/navy palette & works when speaking.

import type { FaceRenderState } from "./faceStyles.ts";

export interface CozmoGeom {
  cx: number;
  minDim: number;
  eyeOffsetX: number;
  eyeW: number;
  eyeH: number;
}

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

const EXTRA_SET = new Set<string>([
  "astronaut",
  "wizard",
  "dino",
  "cowboy",
  "knight",
  "charging",
  "rainbow",
  "tornado",
  "dragon",
  "chef",
  "clown",
  "zombie",
  "soccer",
  "rocket",
  "karate",
]);

export function drawCozmoExtra(
  ctx: CanvasRenderingContext2D,
  s: FaceRenderState,
  g: CozmoGeom
): boolean {
  const exp = s.expression;
  if (!EXTRA_SET.has(exp)) return false;

  const { cx, minDim, eyeOffsetX, eyeW, eyeH } = g;
  const needsHeadroom = ["wizard", "cowboy", "rainbow", "chef", "astronaut"].includes(exp);
  const cy = (needsHeadroom ? s.height * 0.56 : s.height * 0.48) +
    (exp === "rainbow" ? Math.abs(Math.sin(s.t * 6)) * -eyeH * 0.06 : 0);
  const lookDx = Math.sin(s.t * 1.2) * (eyeW * 0.07);
  const lookDy = Math.cos(s.t * 0.9) * (eyeH * 0.04);

  ctx.save();
  ctx.shadowColor = s.eyeColor;
  ctx.shadowBlur = Math.max(12, minDim * 0.06);

  if (exp === "astronaut") {
    // Space helmet dome & visor reflection
    const hr = Math.min(s.width * 0.42, eyeOffsetX + eyeW * 1.15);
    const hv = Math.min(s.height * 0.4, eyeH * 1.35);
    ctx.save();
    ctx.strokeStyle = s.eyeColor;
    ctx.lineWidth = Math.max(5, eyeW * 0.09);
    ctx.beginPath();
    ctx.ellipse(cx, cy, hr, hv, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = WHITE;
    ctx.globalAlpha = 0.45;
    ctx.beginPath();
    ctx.ellipse(cx, cy, hr * 0.88, hv * 0.84, 0, Math.PI * 1.12, Math.PI * 1.48);
    ctx.stroke();
    ctx.restore();

    drawSquircleEyes(ctx, cx, cy, eyeOffsetX * 0.92, eyeW * 0.95, eyeH * 0.95, s.eyeColor, s.blinking, lookDx, lookDy);

    // Orbiting ringed planet & twinkling stars
    const px = cx + Math.cos(s.t * 0.9) * hr * 0.78;
    const py = cy - hv * 0.82 + Math.sin(s.t * 1.8) * 6;
    ctx.fillStyle = THINK_YELLOW;
    ctx.beginPath();
    ctx.arc(px, py, Math.max(8, eyeW * 0.14), 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = WHITE;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(px, py, Math.max(16, eyeW * 0.28), Math.max(5, eyeW * 0.07), -0.3, 0, Math.PI * 2);
    ctx.stroke();
    drawStar(ctx, cx - hr * 0.7, cy - hv * 0.65, 8, 2.5, 4, s.t * 2);
  } else if (exp === "wizard") {
    // Pointy wizard hat with golden stars & swirling magic sparks
    const hatBaseY = cy - eyeH * 0.56;
    const brimW = eyeOffsetX * 2 + eyeW * 1.4;
    ctx.fillStyle = s.eyeColor;
    rrPath(ctx, cx - brimW / 2, hatBaseY - 8, brimW, 16, 8);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - eyeW * 0.95, hatBaseY - 6);
    ctx.quadraticCurveTo(cx - eyeW * 0.2, hatBaseY - eyeH * 0.85, cx + eyeW * 0.25, hatBaseY - eyeH * 1.3);
    ctx.quadraticCurveTo(cx + eyeW * 0.45, hatBaseY - eyeH * 0.6, cx + eyeW * 0.95, hatBaseY - 6);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = THINK_YELLOW;
    drawStar(ctx, cx - eyeW * 0.15, hatBaseY - eyeH * 0.55, 11, 4, 5, s.t);
    drawStar(ctx, cx + eyeW * 0.22, hatBaseY - eyeH * 0.28, 7, 2.5, 5, -s.t);

    drawSquircleEyes(ctx, cx, cy, eyeOffsetX, eyeW, eyeH, s.eyeColor, s.blinking, lookDx, lookDy);

    // Swirling magic orbit sparkles
    for (let i = 0; i < 4; i++) {
      const a = s.t * 3 + (i * Math.PI) / 2;
      const sx = cx + Math.cos(a) * (eyeOffsetX + eyeW * 0.72);
      const sy = cy + Math.sin(a) * (eyeH * 0.52);
      ctx.fillStyle = i % 2 === 0 ? THINK_YELLOW : WHITE;
      drawStar(ctx, sx, sy, 8, 2.5, 4, s.t * 4 + i);
    }
  } else if (exp === "dino") {
    // Fierce reptile eyes with vertical slits + chomping T-Rex teeth!
    for (const side of [-1, 1] as const) {
      const ex = cx + side * eyeOffsetX;
      ctx.fillStyle = s.eyeColor;
      rrPath(ctx, ex - eyeW * 0.52, cy - eyeH * 0.42, eyeW * 1.04, eyeH * 0.84, eyeW * 0.28);
      ctx.fill();
      ctx.save();
      ctx.shadowBlur = 0;
      ctx.fillStyle = DARK_PUPIL;
      ctx.beginPath();
      ctx.ellipse(ex + lookDx * 0.5, cy, eyeW * 0.12, eyeH * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (!s.isSpeaking) {
      const chomp = Math.abs(Math.sin(s.t * 5.5)) * (eyeH * 0.22);
      const mw = eyeOffsetX * 1.5;
      const my = cy + eyeH * 0.76;
      ctx.fillStyle = WHITE;
      const teeth = 5;
      const tw = mw / teeth;
      for (let i = 0; i < teeth; i++) {
        const tx = cx - mw / 2 + i * tw + tw / 2;
        ctx.beginPath();
        ctx.moveTo(tx - tw * 0.36, my - chomp * 0.5);
        ctx.lineTo(tx + tw * 0.36, my - chomp * 0.5);
        ctx.lineTo(tx, my + eyeH * 0.22 - chomp * 0.5);
        ctx.closePath();
        ctx.fill();
      }
    }
  } else if (exp === "cowboy") {
    // Wide-brimmed cowboy hat + golden sheriff star!
    const hatY = cy - eyeH * 0.58;
    const brimW = eyeOffsetX * 2 + eyeW * 1.65;
    ctx.fillStyle = ANNOYED_ORANGE;
    ctx.shadowColor = ANNOYED_ORANGE;
    ctx.beginPath();
    ctx.ellipse(cx, hatY, brimW / 2, eyeH * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();
    rrPath(ctx, cx - eyeW * 1.05, hatY - eyeH * 0.88, eyeW * 2.1, eyeH * 0.88, eyeW * 0.36);
    ctx.fill();

    ctx.fillStyle = THINK_YELLOW;
    drawStar(ctx, cx, hatY - eyeH * 0.42, eyeW * 0.26, eyeW * 0.11, 5, 0);

    drawSquircleEyes(ctx, cx, cy, eyeOffsetX, eyeW * 1.02, eyeH * 0.96, s.eyeColor, s.blinking, lookDx, lookDy);
    drawCheekLightningBolts(ctx, cx, cy + eyeH * 0.52, eyeOffsetX + eyeW * 0.52);
  } else if (exp === "knight") {
    // Armored helmet silhouette & glowing visor slit
    const hw = eyeOffsetX * 2 + eyeW * 1.55;
    const hh = eyeH * 1.65;
    ctx.strokeStyle = s.eyeColor;
    ctx.lineWidth = Math.max(5, eyeW * 0.09);
    rrPath(ctx, cx - hw / 2, cy - hh * 0.52, hw, hh, hw * 0.28);
    ctx.stroke();

    // Helmet top crest
    ctx.fillStyle = SURPRISE_CORAL;
    rrPath(ctx, cx - eyeW * 0.16, cy - hh * 0.68, eyeW * 0.32, eyeH * 0.34, 8);
    ctx.fill();

    // Glowing heroic knight eyes behind visor bar
    for (const side of [-1, 1] as const) {
      const ex = cx + side * eyeOffsetX;
      ctx.fillStyle = s.eyeColor;
      rrPath(ctx, ex - eyeW * 0.52, cy - eyeH * 0.24, eyeW * 1.04, eyeH * 0.48, 10);
      ctx.fill();
    }
    ctx.fillStyle = WHITE;
    ctx.fillRect(cx - hw * 0.4, cy + eyeH * 0.45, hw * 0.8, 4);
  } else if (exp === "charging") {
    // Big glowing battery filling 1 -> 4 green/cyan bars + pulsing lightning bolt
    const bw = Math.min(s.width * 0.56, eyeW * 2.5);
    const bh = eyeH * 1.02;
    const bx = cx - bw / 2;
    const by = cy - bh / 2;
    const strokeW = Math.max(5, eyeW * 0.09);

    ctx.strokeStyle = s.eyeColor;
    ctx.lineWidth = strokeW;
    rrPath(ctx, bx, by, bw, bh, bh * 0.22);
    ctx.stroke();

    ctx.fillStyle = s.eyeColor;
    rrPath(ctx, bx + bw + strokeW * 0.4, cy - bh * 0.22, strokeW * 1.35, bh * 0.44, 4);
    ctx.fill();

    const activeBars = 1 + (Math.floor(s.t * 2.4) % 4);
    const pad = strokeW * 1.4;
    const innerW = bw - pad * 2;
    const barGap = 8;
    const barW = (innerW - barGap * 3) / 4;
    for (let i = 0; i < activeBars; i++) {
      ctx.fillStyle = i >= 2 ? MINT_GREEN : s.eyeColor;
      rrPath(ctx, bx + pad + i * (barW + barGap), by + pad, barW, bh - pad * 2, 6);
      ctx.fill();
    }

    // Center lightning bolt
    const pulse = 0.85 + 0.15 * Math.sin(s.t * 8);
    ctx.fillStyle = THINK_YELLOW;
    ctx.beginPath();
    ctx.moveTo(cx + 8 * pulse, cy - bh * 0.28);
    ctx.lineTo(cx - 14 * pulse, cy + 4);
    ctx.lineTo(cx + 2, cy + 4);
    ctx.lineTo(cx - 8 * pulse, cy + bh * 0.28);
    ctx.lineTo(cx + 14 * pulse, cy - 4);
    ctx.lineTo(cx - 2, cy - 4);
    ctx.closePath();
    ctx.fill();
  } else if (exp === "rainbow") {
    // Shimmering 5-band rainbow arc over happy ^ ^ eyes
    const colors = [HEART_PINK, ANNOYED_ORANGE, THINK_YELLOW, MINT_GREEN, s.eyeColor];
    const baseR = eyeOffsetX + eyeW * 0.72;
    const bandW = Math.max(8, eyeW * 0.14);
    for (let i = 0; i < colors.length; i++) {
      ctx.strokeStyle = colors[i];
      ctx.shadowColor = colors[i];
      ctx.lineWidth = bandW;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(cx, cy - eyeH * 0.25, baseR - i * bandW * 0.92, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();
    }
    drawHappyArcEyes(ctx, cx, cy + eyeH * 0.1, eyeOffsetX, eyeW, eyeH, s.eyeColor);
    drawCheekLightningBolts(ctx, cx, cy + eyeH * 0.56, eyeOffsetX + eyeW * 0.52);
  } else if (exp === "tornado") {
    // Spinning funnel tornado twisting in the center + bobbing eyes
    const wobble = Math.sin(s.t * 7) * (eyeW * 0.12);
    ctx.strokeStyle = s.eyeColor;
    ctx.lineCap = "round";
    for (let i = 0; i < 6; i++) {
      const p = i / 5;
      const rw = eyeW * (1.85 - p * 1.45);
      const ry = cy - eyeH * 0.55 + p * eyeH * 1.35;
      const rx = cx + Math.sin(s.t * 8 + i * 0.9) * (eyeW * 0.24) + wobble * (1 - p);
      ctx.lineWidth = Math.max(4, eyeW * 0.08);
      ctx.beginPath();
      ctx.ellipse(rx, ry, rw, eyeH * 0.12, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    drawSquircleEyes(ctx, cx, cy - eyeH * 0.12, eyeOffsetX, eyeW * 0.82, eyeH * 0.82, WHITE, s.blinking, wobble, 0);
  } else if (exp === "dragon") {
    // Twin jagged horns + narrow dragon eyes + animated fire breath!
    ctx.fillStyle = THINK_YELLOW;
    for (const side of [-1, 1] as const) {
      const hx = cx + side * eyeOffsetX;
      const hy = cy - eyeH * 0.55;
      ctx.beginPath();
      ctx.moveTo(hx - eyeW * 0.25, hy);
      ctx.lineTo(hx + side * eyeW * 0.55, hy - eyeH * 0.72);
      ctx.lineTo(hx + eyeW * 0.25, hy);
      ctx.closePath();
      ctx.fill();

      // Narrow fierce eye
      ctx.fillStyle = s.eyeColor;
      rrPath(ctx, hx - eyeW * 0.54, cy - eyeH * 0.34, eyeW * 1.08, eyeH * 0.68, eyeW * 0.22);
      ctx.fill();
      ctx.fillStyle = THINK_YELLOW;
    }

    if (!s.isSpeaking) {
      // Flickering flame puffs below
      const flameReach = eyeH * (0.42 + Math.abs(Math.sin(s.t * 10)) * 0.25);
      const fy = cy + eyeH * 0.62;
      ctx.fillStyle = SURPRISE_CORAL;
      ctx.beginPath();
      ctx.ellipse(cx, fy + flameReach * 0.35, eyeW * 0.65, flameReach * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = THINK_YELLOW;
      ctx.beginPath();
      ctx.ellipse(cx, fy + flameReach * 0.25, eyeW * 0.36, flameReach * 0.35, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (exp === "chef") {
    // Puffy 3-lobe chef hat + happy ^ ^ eyes
    const hatY = cy - eyeH * 0.64 + Math.sin(s.t * 3) * 3;
    ctx.fillStyle = WHITE;
    ctx.shadowColor = s.eyeColor;
    rrPath(ctx, cx - eyeW * 0.9, hatY - eyeH * 0.35, eyeW * 1.8, eyeH * 0.42, 10);
    ctx.fill();
    for (const [lx, ly, lr] of [
      [-eyeW * 0.65, hatY - eyeH * 0.52, eyeW * 0.46],
      [eyeW * 0.65, hatY - eyeH * 0.52, eyeW * 0.46],
      [0, hatY - eyeH * 0.72, eyeW * 0.56],
    ] as const) {
      ctx.beginPath();
      ctx.arc(cx + lx, ly, lr, 0, Math.PI * 2);
      ctx.fill();
    }
    drawHappyArcEyes(ctx, cx, cy + eyeH * 0.05, eyeOffsetX, eyeW, eyeH, s.eyeColor);
    drawCheekLightningBolts(ctx, cx, cy + eyeH * 0.52, eyeOffsetX + eyeW * 0.52);
  } else if (exp === "clown") {
    // Big playful eyes + bouncy glowing red/coral clown nose + bubbles!
    drawSquircleEyes(ctx, cx, cy - eyeH * 0.05, eyeOffsetX, eyeW * 1.1, eyeH * 1.1, s.eyeColor, s.blinking, lookDx, lookDy);
    const nosePulse = 1 + Math.sin(s.t * 7) * 0.14;
    ctx.fillStyle = SURPRISE_CORAL;
    ctx.shadowColor = SURPRISE_CORAL;
    ctx.beginPath();
    ctx.arc(cx, cy + eyeH * 0.42, Math.max(16, eyeW * 0.34 * nosePulse), 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = WHITE;
    ctx.beginPath();
    ctx.arc(cx - eyeW * 0.1, cy + eyeH * 0.34, Math.max(4, eyeW * 0.08), 0, Math.PI * 2);
    ctx.fill();
  } else if (exp === "zombie") {
    // Lopsided swaying zombie eyes + crooked wavy mouth
    const sway = Math.sin(s.t * 2.2) * 8;
    ctx.fillStyle = MINT_GREEN;
    ctx.shadowColor = MINT_GREEN;
    rrPath(ctx, cx - eyeOffsetX - eyeW * 0.5, cy - eyeH * 0.24 + sway, eyeW, eyeH * 0.52, 14);
    ctx.fill();
    const bigR = eyeW * 0.62;
    ctx.beginPath();
    ctx.arc(cx + eyeOffsetX, cy - sway, bigR, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = DARK_PUPIL;
    ctx.beginPath();
    ctx.arc(cx + eyeOffsetX + lookDx, cy - sway, bigR * 0.28, 0, Math.PI * 2);
    ctx.fill();

    if (!s.isSpeaking) {
      ctx.strokeStyle = MINT_GREEN;
      ctx.lineWidth = Math.max(5, eyeW * 0.09);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx - eyeW * 0.7, cy + eyeH * 0.78);
      ctx.quadraticCurveTo(cx - eyeW * 0.25, cy + eyeH * 0.62, cx, cy + eyeH * 0.8);
      ctx.quadraticCurveTo(cx + eyeW * 0.25, cy + eyeH * 0.96, cx + eyeW * 0.7, cy + eyeH * 0.76);
      ctx.stroke();
    }
  } else if (exp === "soccer") {
    // Excited eyes watching a bouncing soccer ball juggling at the bottom!
    const bx = cx + Math.sin(s.t * 2.5) * eyeOffsetX * 0.85;
    const by = cy + eyeH * 0.88 - Math.abs(Math.sin(s.t * 5)) * (eyeH * 0.42);
    const trackDx = Math.sin(s.t * 2.5) * (eyeW * 0.2);

    drawSquircleEyes(ctx, cx, cy - eyeH * 0.08, eyeOffsetX, eyeW * 1.08, eyeH * 1.08, s.eyeColor, s.blinking, trackDx, eyeH * 0.08);

    const br = Math.max(18, eyeW * 0.34);
    ctx.fillStyle = WHITE;
    ctx.shadowColor = WHITE;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = DARK_PUPIL;
    ctx.beginPath();
    ctx.arc(bx, by, br * 0.32, 0, Math.PI * 2);
    ctx.fill();
    for (let i = 0; i < 5; i++) {
      const a = s.t * 3 + (i * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.arc(bx + Math.cos(a) * br * 0.65, by + Math.sin(a) * br * 0.65, br * 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (exp === "rocket") {
    // Hyped eyes looking UP at a glowing rocket blasting off in the center!
    drawSquircleEyes(ctx, cx, cy, eyeOffsetX * 1.12, eyeW * 1.04, eyeH * 1.1, s.eyeColor, s.blinking, 0, -eyeH * 0.14);

    const rp = (s.t * 0.75) % 1;
    const ry = cy + eyeH * 0.7 - rp * eyeH * 1.65;
    const rw = eyeW * 0.42;
    const rh = eyeH * 0.65;

    // Rocket exhaust flames
    ctx.fillStyle = Math.sin(s.t * 30) > 0 ? THINK_YELLOW : SURPRISE_CORAL;
    ctx.beginPath();
    ctx.moveTo(cx - rw * 0.38, ry + rh * 0.5);
    ctx.lineTo(cx + rw * 0.38, ry + rh * 0.5);
    ctx.lineTo(cx, ry + rh * 0.5 + eyeH * (0.38 + Math.sin(s.t * 25) * 0.12));
    ctx.closePath();
    ctx.fill();

    // Rocket body & nose cone
    ctx.fillStyle = WHITE;
    rrPath(ctx, cx - rw * 0.45, ry - rh * 0.25, rw * 0.9, rh * 0.78, rw * 0.35);
    ctx.fill();
    ctx.fillStyle = SURPRISE_CORAL;
    ctx.beginPath();
    ctx.moveTo(cx - rw * 0.45, ry - rh * 0.2);
    ctx.lineTo(cx + rw * 0.45, ry - rh * 0.2);
    ctx.lineTo(cx, ry - rh * 0.65);
    ctx.closePath();
    ctx.fill();
  } else if (exp === "karate") {
    // Focused eyes + glowing martial arts headband + energy chop arcs!
    const bandY = cy - eyeH * 0.64;
    ctx.fillStyle = WHITE;
    rrPath(ctx, cx - eyeOffsetX - eyeW * 0.68, bandY, (eyeOffsetX + eyeW * 0.68) * 2, 14, 7);
    ctx.fill();

    drawSquircleEyes(ctx, cx, cy, eyeOffsetX, eyeW * 1.04, eyeH * 0.72, s.eyeColor, s.blinking, lookDx, 0);

    // Flashing karate chop swoosh arcs on both sides
    const slash = Math.sin(s.t * 9) * 0.3;
    ctx.strokeStyle = THINK_YELLOW;
    ctx.shadowColor = THINK_YELLOW;
    ctx.lineWidth = Math.max(5, eyeW * 0.09);
    ctx.lineCap = "round";
    for (const side of [-1, 1] as const) {
      ctx.beginPath();
      ctx.arc(cx + side * (eyeOffsetX + eyeW * 0.8), cy, eyeH * 0.55, (side === 1 ? -0.4 : 2.7) + slash, (side === 1 ? 0.5 : 3.6) + slash);
      ctx.stroke();
    }
  }

  if (s.isSpeaking) {
    drawSpeakingBars(ctx, cx, cy + eyeH * 0.92, eyeW, eyeH, s.eyeColor, s.t);
  }
  ctx.restore();
  return true;
}
