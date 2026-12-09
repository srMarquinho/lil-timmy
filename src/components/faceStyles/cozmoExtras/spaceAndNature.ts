// Space, tech & nature Cozmo Glow expressions (astronaut, rocket, galaxy, cyberpunk, rainbow, volcano & more!).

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
  drawSpiral,
  drawSquircleEyes,
  drawStar,
  roundRectPath,
} from "../../faceDrawing.ts";
import type { CozmoExtraContext, CozmoExtraFace } from "./types.ts";

function drawAstronaut({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH, lookDx, lookDy }: CozmoExtraContext): void {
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
}

function drawRocket({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH }: CozmoExtraContext): void {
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
  roundRectPath(ctx, cx - rw * 0.45, ry - rh * 0.25, rw * 0.9, rh * 0.78, rw * 0.35);
  ctx.fill();
  ctx.fillStyle = SURPRISE_CORAL;
  ctx.beginPath();
  ctx.moveTo(cx - rw * 0.45, ry - rh * 0.2);
  ctx.lineTo(cx + rw * 0.45, ry - rh * 0.2);
  ctx.lineTo(cx, ry - rh * 0.65);
  ctx.closePath();
  ctx.fill();
}

function drawGalaxy({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH }: CozmoExtraContext): void {
  // Cosmic glowing spiral-galaxy eyes + twinkling nebula stars!
  for (const side of [-1, 1] as const) {
    const ex = cx + side * eyeOffsetX;
    ctx.strokeStyle = side === -1 ? s.eyeColor : HEART_PINK;
    drawSpiral(ctx, ex, cy, eyeW * 0.52, s.t * 2.2 * side, Math.max(4, eyeW * 0.08), 36);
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
}

function drawBlackHole({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH }: CozmoExtraContext): void {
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
}

function drawCharging({ ctx, s, cx, cy, eyeW, eyeH }: CozmoExtraContext): void {
  // Big glowing battery filling 1 -> 4 green/cyan bars + pulsing lightning bolt
  const bw = Math.min(s.width * 0.56, eyeW * 2.5);
  const bh = eyeH * 1.02;
  const bx = cx - bw / 2;
  const by = cy - bh / 2;
  const strokeW = Math.max(5, eyeW * 0.09);

  ctx.strokeStyle = s.eyeColor;
  ctx.lineWidth = strokeW;
  roundRectPath(ctx, bx, by, bw, bh, bh * 0.22);
  ctx.stroke();

  ctx.fillStyle = s.eyeColor;
  roundRectPath(ctx, bx + bw + strokeW * 0.4, cy - bh * 0.22, strokeW * 1.35, bh * 0.44, 4);
  ctx.fill();

  const activeBars = 1 + (Math.floor(s.t * 2.4) % 4);
  const pad = strokeW * 1.4;
  const innerW = bw - pad * 2;
  const barGap = 8;
  const barW = (innerW - barGap * 3) / 4;
  for (let i = 0; i < activeBars; i++) {
    ctx.fillStyle = i >= 2 ? MINT_GREEN : s.eyeColor;
    roundRectPath(ctx, bx + pad + i * (barW + barGap), by + pad, barW, bh - pad * 2, 6);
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
}

function drawCyberpunk({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH, lookDx }: CozmoExtraContext): void {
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
}

function drawMatrix({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH, lookDx, lookDy }: CozmoExtraContext): void {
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
}

function drawRainbow({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH }: CozmoExtraContext): void {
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
}

function drawTornado({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH }: CozmoExtraContext): void {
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
}

function drawVolcano({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH }: CozmoExtraContext): void {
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
}

function drawSnowman({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH }: CozmoExtraContext): void {
  // Cozy top hat + happy eyes + bright orange carrot nose!
  const hatY = cy - eyeH * 0.56;
  ctx.fillStyle = s.eyeColor;
  roundRectPath(ctx, cx - eyeW * 1.15, hatY - 6, eyeW * 2.3, 12, 6);
  ctx.fill();
  roundRectPath(ctx, cx - eyeW * 0.72, hatY - eyeH * 0.78, eyeW * 1.44, eyeH * 0.78, 8);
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
}

function drawPumpkin({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH }: CozmoExtraContext): void {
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
}

export const SPACE_AND_NATURE_FACES: Partial<Record<Expression, CozmoExtraFace>> = {
  astronaut: { draw: drawAstronaut, headroom: true },
  rocket: { draw: drawRocket },
  galaxy: { draw: drawGalaxy },
  black_hole: { draw: drawBlackHole },
  charging: { draw: drawCharging },
  cyberpunk: { draw: drawCyberpunk },
  matrix: { draw: drawMatrix },
  rainbow: { draw: drawRainbow, headroom: true, bounceY: (s, g) => Math.abs(Math.sin(s.t * 6)) * -g.eyeH * 0.06 },
  tornado: { draw: drawTornado },
  volcano: { draw: drawVolcano },
  snowman: { draw: drawSnowman, headroom: true },
  pumpkin: { draw: drawPumpkin },
};
