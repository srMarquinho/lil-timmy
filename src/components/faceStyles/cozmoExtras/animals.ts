// Animal & creature Cozmo Glow expressions (dino, dragon, shark, unicorn, fox, owl & more!).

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

function drawDino({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH, lookDx }: CozmoExtraContext): void {
  // Fierce reptile eyes with vertical slits + chomping T-Rex teeth!
  for (const side of [-1, 1] as const) {
    const ex = cx + side * eyeOffsetX;
    ctx.fillStyle = s.eyeColor;
    roundRectPath(ctx, ex - eyeW * 0.52, cy - eyeH * 0.42, eyeW * 1.04, eyeH * 0.84, eyeW * 0.28);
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
}

function drawDragon({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH }: CozmoExtraContext): void {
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
    roundRectPath(ctx, hx - eyeW * 0.54, cy - eyeH * 0.34, eyeW * 1.08, eyeH * 0.68, eyeW * 0.22);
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
}

function drawShark({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH, lookDx }: CozmoExtraContext): void {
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
}

function drawUnicorn({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH }: CozmoExtraContext): void {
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
}

function drawDog({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH, lookDx, lookDy }: CozmoExtraContext): void {
  // Floppy bouncing ears + cheerful eyes + wagging pink tongue!
  const flop = Math.sin(s.t * 5) * 0.14;
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.translate(cx + side * (eyeOffsetX + eyeW * 0.62), cy - eyeH * 0.35);
    ctx.rotate(side * (0.28 + flop));
    ctx.fillStyle = s.eyeColor;
    roundRectPath(ctx, -eyeW * 0.25, 0, eyeW * 0.5, eyeH * 0.92, eyeW * 0.24);
    ctx.fill();
    ctx.restore();
  }
  drawSquircleEyes(ctx, cx, cy - eyeH * 0.05, eyeOffsetX * 0.9, eyeW * 0.95, eyeH * 0.98, s.eyeColor, s.blinking, lookDx, lookDy);

  if (!s.isSpeaking) {
    const wag = Math.sin(s.t * 10) * 5;
    ctx.fillStyle = HEART_PINK;
    ctx.shadowColor = HEART_PINK;
    roundRectPath(ctx, cx - eyeW * 0.2 + wag, cy + eyeH * 0.62, eyeW * 0.4, eyeH * 0.36, eyeW * 0.2);
    ctx.fill();
  }
}

function drawPanda({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH, lookDx, lookDy }: CozmoExtraContext): void {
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
}

function drawFrog({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH }: CozmoExtraContext): void {
  // Bulging frog eyes + wide grin + zipping pink frog tongue!
  for (const side of [-1, 1] as const) {
    const ex = cx + side * eyeOffsetX;
    ctx.fillStyle = MINT_GREEN;
    ctx.shadowColor = MINT_GREEN;
    ctx.beginPath();
    ctx.arc(ex, cy - eyeH * 0.15, eyeW * 0.54, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = DARK_PUPIL;
    roundRectPath(ctx, ex - eyeW * 0.28, cy - eyeH * 0.22, eyeW * 0.56, eyeH * 0.14, 6);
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
}

function drawBee({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH }: CozmoExtraContext): void {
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
}

function drawOctopus({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH, lookDx, lookDy }: CozmoExtraContext): void {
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
}

function drawFox({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH, lookDx }: CozmoExtraContext): void {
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
}

function drawOwl({ ctx, cx, cy, eyeOffsetX, eyeW, eyeH, lookDx, lookDy }: CozmoExtraContext): void {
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
}

function drawBunny({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH, lookDx, lookDy }: CozmoExtraContext): void {
  // Tall bobbing bunny ears + sweet eyes + twitching pink nose!
  for (const side of [-1, 1] as const) {
    const wiggle = Math.sin(s.t * 4.5 + side) * 0.12;
    ctx.save();
    ctx.translate(cx + side * eyeOffsetX * 0.72, cy - eyeH * 0.48);
    ctx.rotate(side * 0.16 + wiggle);
    ctx.fillStyle = WHITE;
    roundRectPath(ctx, -eyeW * 0.24, -eyeH * 0.95, eyeW * 0.48, eyeH * 0.95, eyeW * 0.24);
    ctx.fill();
    ctx.fillStyle = HEART_PINK;
    roundRectPath(ctx, -eyeW * 0.12, -eyeH * 0.8, eyeW * 0.24, eyeH * 0.66, eyeW * 0.12);
    ctx.fill();
    ctx.restore();
  }
  drawSquircleEyes(ctx, cx, cy, eyeOffsetX, eyeW, eyeH, s.eyeColor, s.blinking, lookDx, lookDy);
  ctx.fillStyle = HEART_PINK;
  ctx.beginPath();
  ctx.ellipse(cx, cy + eyeH * 0.45 + Math.sin(s.t * 14) * 2, eyeW * 0.16, eyeH * 0.1, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawLion({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH, lookDx }: CozmoExtraContext): void {
  // Big radiating golden-orange sunburst lion mane + proud eyes!
  ctx.fillStyle = ANNOYED_ORANGE;
  ctx.shadowColor = ANNOYED_ORANGE;
  drawStar(ctx, cx, cy, eyeOffsetX + eyeW * 0.95, eyeOffsetX + eyeW * 0.68, 16, s.t * 0.4);
  ctx.fillStyle = s.bgColor;
  ctx.beginPath();
  ctx.ellipse(cx, cy, eyeOffsetX + eyeW * 0.55, eyeH * 0.88, 0, 0, Math.PI * 2);
  ctx.fill();
  drawSquircleEyes(ctx, cx, cy, eyeOffsetX * 0.88, eyeW * 0.92, eyeH * 0.86, THINK_YELLOW, s.blinking, lookDx, 0);
}

function drawPenguin({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH }: CozmoExtraContext): void {
  // Cute happy eyes + golden beak + flapping flippers!
  const flap = Math.sin(s.t * 8) * 0.3;
  ctx.fillStyle = s.eyeColor;
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.translate(cx + side * (eyeOffsetX + eyeW * 0.65), cy + eyeH * 0.2);
    ctx.rotate(side * (0.4 + flap));
    roundRectPath(ctx, -eyeW * 0.18, 0, eyeW * 0.36, eyeH * 0.72, eyeW * 0.18);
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
}

function drawButterfly({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH }: CozmoExtraContext): void {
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
}

function drawSpider({ ctx, s, cx, cy, eyeOffsetX, eyeW, eyeH, lookDx, lookDy }: CozmoExtraContext): void {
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
}

export const ANIMAL_FACES: Partial<Record<Expression, CozmoExtraFace>> = {
  dino: { draw: drawDino },
  dragon: { draw: drawDragon },
  shark: { draw: drawShark },
  unicorn: { draw: drawUnicorn, headroom: true },
  dog: { draw: drawDog },
  panda: { draw: drawPanda, headroom: true },
  frog: { draw: drawFrog },
  bee: { draw: drawBee, headroom: true },
  octopus: { draw: drawOctopus },
  fox: { draw: drawFox, headroom: true },
  owl: { draw: drawOwl },
  bunny: { draw: drawBunny, headroom: true },
  lion: { draw: drawLion, headroom: true },
  penguin: { draw: drawPenguin },
  butterfly: { draw: drawButterfly },
  spider: { draw: drawSpider },
};
