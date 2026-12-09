// Sports, party & tasty treat Cozmo Glow expressions (soccer, karate, basketball, birthday, pizza & more!).

import type { Expression } from "../../../types.ts";
import {
  ANNOYED_ORANGE,
  DARK_PUPIL,
  HEART_PINK,
  MINT_GREEN,
  SURPRISE_CORAL,
  THINK_YELLOW,
  WHITE,
  drawHappyArcEyes,
  drawSquircleEyes,
  drawStar,
  roundRectPath,
} from "../../faceDrawing.ts";
import type { CozmoExtraContext, CozmoExtraFace } from "./types.ts";

function drawSoccer({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH }: CozmoExtraContext): void {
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
}

function drawKarate({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH, lookDx }: CozmoExtraContext): void {
  // Focused eyes + glowing martial arts headband + energy chop arcs!
  const bandY = cy - eyeH * 0.64;
  ctx.fillStyle = WHITE;
  roundRectPath(ctx, cx - eyeOffsetX - eyeW * 0.68, bandY, (eyeOffsetX + eyeW * 0.68) * 2, 14, 7);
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

function drawBasketball({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH }: CozmoExtraContext): void {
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
}

function drawSkateboard({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH, lookDx }: CozmoExtraContext): void {
  // Cool eyes + backwards skater cap + speed streaks!
  const capY = cy - eyeH * 0.56;
  ctx.fillStyle = SURPRISE_CORAL;
  ctx.shadowColor = SURPRISE_CORAL;
  ctx.beginPath();
  ctx.arc(cx, capY, eyeW * 1.15, Math.PI, 0);
  ctx.fill();
  roundRectPath(ctx, cx + eyeW * 0.6, capY - 12, eyeW * 0.85, 14, 7);
  ctx.fill();

  drawSquircleEyes(ctx, cx, cy, eyeOffsetX, eyeW, eyeH * 0.88, s.eyeColor, s.blinking, lookDx, 0);
}

function drawTrophy({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH }: CozmoExtraContext): void {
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
  roundRectPath(ctx, cx - tw * 0.3, ty + th * 0.45, tw * 0.6, 10, 5);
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

function drawDisco({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH }: CozmoExtraContext): void {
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
}

function drawBirthday({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH }: CozmoExtraContext): void {
  // Happy ^ ^ eyes + glowing birthday cake with 3 flickering candles!
  drawHappyArcEyes(ctx, cx, cy - eyeH * 0.14, eyeOffsetX, eyeW, eyeH * 0.9, s.eyeColor);

  if (!s.isSpeaking) {
    const cw = eyeW * 1.5;
    const ch = eyeH * 0.42;
    const cyCake = cy + eyeH * 0.56;
    ctx.fillStyle = HEART_PINK;
    ctx.shadowColor = HEART_PINK;
    roundRectPath(ctx, cx - cw / 2, cyCake, cw, ch, 10);
    ctx.fill();
    ctx.fillStyle = WHITE;
    roundRectPath(ctx, cx - cw / 2, cyCake, cw, 12, 6);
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
}

function drawPizza({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH }: CozmoExtraContext): void {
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
    roundRectPath(ctx, cx - pw * 0.52, py - 8, pw * 1.04, 12, 6);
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
}

function drawIceCream({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH }: CozmoExtraContext): void {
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
}

export const SPORTS_AND_FUN_FACES: Partial<Record<Expression, CozmoExtraFace>> = {
  soccer: { draw: drawSoccer },
  karate: { draw: drawKarate },
  basketball: { draw: drawBasketball },
  skateboard: { draw: drawSkateboard },
  trophy: { draw: drawTrophy, headroom: true },
  disco: { draw: drawDisco, headroom: true },
  birthday: { draw: drawBirthday },
  pizza: { draw: drawPizza },
  ice_cream: { draw: drawIceCream },
};
