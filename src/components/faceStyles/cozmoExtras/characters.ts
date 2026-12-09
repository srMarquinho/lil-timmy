// Costume & character Cozmo Glow expressions (wizard, knight, chef, samurai, viking, scientist & more!).

import type { Expression } from "../../../types.ts";
import {
  ANNOYED_ORANGE,
  DARK_PUPIL,
  HEART_PINK,
  MINT_GREEN,
  SURPRISE_CORAL,
  THINK_YELLOW,
  WHITE,
  drawCheekLightningBolts,
  drawHappyArcEyes,
  drawSquircleEyes,
  drawStar,
  roundRectPath,
} from "../../faceDrawing.ts";
import type { CozmoExtraContext, CozmoExtraFace } from "./types.ts";

function drawWizard({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH, lookDx, lookDy }: CozmoExtraContext): void {
  // Pointy wizard hat with golden stars & swirling magic sparks
  const hatBaseY = cy - eyeH * 0.56;
  const brimW = eyeOffsetX * 2 + eyeW * 1.4;
  ctx.fillStyle = s.eyeColor;
  roundRectPath(ctx, cx - brimW / 2, hatBaseY - 8, brimW, 16, 8);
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
}

function drawCowboy({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH, lookDx, lookDy }: CozmoExtraContext): void {
  // Wide-brimmed cowboy hat + golden sheriff star!
  const hatY = cy - eyeH * 0.58;
  const brimW = eyeOffsetX * 2 + eyeW * 1.65;
  ctx.fillStyle = ANNOYED_ORANGE;
  ctx.shadowColor = ANNOYED_ORANGE;
  ctx.beginPath();
  ctx.ellipse(cx, hatY, brimW / 2, eyeH * 0.2, 0, 0, Math.PI * 2);
  ctx.fill();
  roundRectPath(ctx, cx - eyeW * 1.05, hatY - eyeH * 0.88, eyeW * 2.1, eyeH * 0.88, eyeW * 0.36);
  ctx.fill();

  ctx.fillStyle = THINK_YELLOW;
  drawStar(ctx, cx, hatY - eyeH * 0.42, eyeW * 0.26, eyeW * 0.11, 5, 0);

  drawSquircleEyes(ctx, cx, cy, eyeOffsetX, eyeW * 1.02, eyeH * 0.96, s.eyeColor, s.blinking, lookDx, lookDy);
  drawCheekLightningBolts(ctx, cx, cy + eyeH * 0.52, eyeOffsetX + eyeW * 0.52);
}

function drawKnight({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH }: CozmoExtraContext): void {
  // Armored helmet silhouette & glowing visor slit
  const hw = eyeOffsetX * 2 + eyeW * 1.55;
  const hh = eyeH * 1.65;
  ctx.strokeStyle = s.eyeColor;
  ctx.lineWidth = Math.max(5, eyeW * 0.09);
  roundRectPath(ctx, cx - hw / 2, cy - hh * 0.52, hw, hh, hw * 0.28);
  ctx.stroke();

  // Helmet top crest
  ctx.fillStyle = SURPRISE_CORAL;
  roundRectPath(ctx, cx - eyeW * 0.16, cy - hh * 0.68, eyeW * 0.32, eyeH * 0.34, 8);
  ctx.fill();

  // Glowing heroic knight eyes behind visor bar
  for (const side of [-1, 1] as const) {
    const ex = cx + side * eyeOffsetX;
    ctx.fillStyle = s.eyeColor;
    roundRectPath(ctx, ex - eyeW * 0.52, cy - eyeH * 0.24, eyeW * 1.04, eyeH * 0.48, 10);
    ctx.fill();
  }
  ctx.fillStyle = WHITE;
  ctx.fillRect(cx - hw * 0.4, cy + eyeH * 0.45, hw * 0.8, 4);
}

function drawChef({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH }: CozmoExtraContext): void {
  // Puffy 3-lobe chef hat + happy ^ ^ eyes
  const hatY = cy - eyeH * 0.64 + Math.sin(s.t * 3) * 3;
  ctx.fillStyle = WHITE;
  ctx.shadowColor = s.eyeColor;
  roundRectPath(ctx, cx - eyeW * 0.9, hatY - eyeH * 0.35, eyeW * 1.8, eyeH * 0.42, 10);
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
}

function drawClown({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH, lookDx, lookDy }: CozmoExtraContext): void {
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
}

function drawZombie({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH, lookDx }: CozmoExtraContext): void {
  // Lopsided swaying zombie eyes + crooked wavy mouth
  const sway = Math.sin(s.t * 2.2) * 8;
  ctx.fillStyle = MINT_GREEN;
  ctx.shadowColor = MINT_GREEN;
  roundRectPath(ctx, cx - eyeOffsetX - eyeW * 0.5, cy - eyeH * 0.24 + sway, eyeW, eyeH * 0.52, 14);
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
}

function drawSamurai({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH, lookDx }: CozmoExtraContext): void {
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
}

function drawMermaid({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH, lookDx, lookDy }: CozmoExtraContext): void {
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

function drawMummy({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH, lookDx }: CozmoExtraContext): void {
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
}

function drawPharaoh({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH, lookDx }: CozmoExtraContext): void {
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
}

function drawViking({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH, lookDx }: CozmoExtraContext): void {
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
}

function drawDj({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH }: CozmoExtraContext): void {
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
    roundRectPath(ctx, cx + side * archR - eyeW * 0.18, cy - eyeH * 0.4, eyeW * 0.36, eyeH * 0.68, 12);
    ctx.fill();
  }
  drawHappyArcEyes(ctx, cx, cy - eyeH * 0.12, eyeOffsetX, eyeW * 0.95, eyeH * 0.9, s.eyeColor);

  if (!s.isSpeaking) {
    const eqColors = [s.eyeColor, MINT_GREEN, THINK_YELLOW, HEART_PINK];
    for (let i = -4; i <= 4; i++) {
      const bh = Math.max(10, eyeH * (0.14 + Math.abs(Math.sin(s.t * 11 + i * 0.8)) * 0.34));
      ctx.fillStyle = eqColors[Math.abs(i) % eqColors.length];
      roundRectPath(ctx, cx + i * (eyeW * 0.34) - 6, cy + eyeH * 0.82 - bh / 2, 12, bh, 6);
      ctx.fill();
    }
  }
}

function drawScientist({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH, lookDx, lookDy }: CozmoExtraContext): void {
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
}

export const CHARACTER_FACES: Partial<Record<Expression, CozmoExtraFace>> = {
  wizard: { draw: drawWizard, headroom: true },
  cowboy: { draw: drawCowboy, headroom: true },
  knight: { draw: drawKnight },
  chef: { draw: drawChef, headroom: true },
  clown: { draw: drawClown },
  zombie: { draw: drawZombie },
  samurai: { draw: drawSamurai, headroom: true },
  mermaid: { draw: drawMermaid },
  mummy: { draw: drawMummy },
  pharaoh: { draw: drawPharaoh, headroom: true },
  viking: { draw: drawViking, headroom: true },
  dj: { draw: drawDj },
  scientist: { draw: drawScientist },
};
