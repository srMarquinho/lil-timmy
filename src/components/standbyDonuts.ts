// Quiet standby mode animation: Lil Timmy happily munches frosted sprinkled
// doughnuts on his screen with zero talking and zero motor movement.

export interface StandbyRenderState {
  width: number;
  height: number;
  eyeColor: string;
  bgColor: string;
  blinking: boolean;
  t: number;
}

export const DONUT_CYCLE_SEC = 10.0;

interface DonutFlavour {
  icing: string;
  sprinkles: readonly string[];
}

const DONUT_FLAVOURS: readonly DonutFlavour[] = [
  { icing: "#ff69a0", sprinkles: ["#ffffff", "#ffdc6e", "#50d2ff", "#5ee6a8"] },
  { icing: "#8a4f2d", sprinkles: ["#ffdc6e", "#ff69a0", "#ffffff", "#5ee6a8"] },
  { icing: "#50d2ff", sprinkles: ["#ffffff", "#ff69a0", "#ffdc6e", "#ff8c5a"] },
  { icing: "#5ee6a8", sprinkles: ["#ff69a0", "#ffffff", "#ffdc6e", "#50d2ff"] },
  { icing: "#ffdc6e", sprinkles: ["#ff69a0", "#50d2ff", "#ffffff", "#ff8c5a"] },
];

const DOUGH_COLOR = "#e8a85a";
const DOUGH_HIGHLIGHT = "#f5c682";
const CHEEK_PINK = "#ff69a0";
const WHITE = "#ffffff";

function easeOutCubic(p: number): number {
  const clamped = Math.max(0, Math.min(1, p));
  return 1 - Math.pow(1 - clamped, 3);
}

function roundRectPath(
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

function drawMiniHeart(
  ctx: CanvasRenderingContext2D,
  hx: number,
  hy: number,
  s: number,
  color: string
): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(hx, hy + s * 0.65);
  ctx.bezierCurveTo(hx - s * 1.2, hy - s * 0.2, hx - s * 0.6, hy - s * 1.0, hx, hy - s * 0.35);
  ctx.bezierCurveTo(hx + s * 0.6, hy - s * 1.0, hx + s * 1.2, hy - s * 0.2, hx, hy + s * 0.65);
  ctx.fill();
}

function drawDonut(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  flavour: DonutFlavour,
  bitesTaken: number,
  bgColor: string,
  tilt: number
): void {
  if (bitesTaken >= 3) return;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);

  // Golden-brown ring dough
  ctx.fillStyle = DOUGH_COLOR;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();

  // Warm dough edge highlight
  ctx.strokeStyle = DOUGH_HIGHLIGHT;
  ctx.lineWidth = Math.max(2, radius * 0.08);
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.88, -Math.PI * 0.85, -Math.PI * 0.15);
  ctx.stroke();

  // Glossy scalloped frosting ring
  const icingR = radius * 0.84;
  ctx.fillStyle = flavour.icing;
  ctx.beginPath();
  const scallops = 10;
  for (let i = 0; i <= scallops * 4; i++) {
    const a = (i / (scallops * 4)) * Math.PI * 2;
    const r = icingR + Math.sin(a * scallops) * (radius * 0.08);
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  // Little glossy icing shine arc
  ctx.strokeStyle = "rgba(255, 255, 255, 0.45)";
  ctx.lineWidth = Math.max(2.5, radius * 0.08);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.64, -Math.PI * 0.78, -Math.PI * 0.35);
  ctx.stroke();

  // Colourful sprinkles around the frosting
  const sprinkleAngles = [0.2, 0.85, 1.5, 2.2, 2.9, 3.6, 4.3, 5.05, 5.7];
  ctx.lineCap = "round";
  ctx.lineWidth = Math.max(2.5, radius * 0.085);
  for (let i = 0; i < sprinkleAngles.length; i++) {
    const a = sprinkleAngles[i];
    const dist = radius * (0.56 + (i % 2) * 0.14);
    const sx = Math.cos(a) * dist;
    const sy = Math.sin(a) * dist;
    const len = radius * 0.14;
    const rot = a + (i % 2 === 0 ? 0.6 : -0.5);
    ctx.strokeStyle = flavour.sprinkles[i % flavour.sprinkles.length];
    ctx.beginPath();
    ctx.moveTo(sx - Math.cos(rot) * len * 0.5, sy - Math.sin(rot) * len * 0.5);
    ctx.lineTo(sx + Math.cos(rot) * len * 0.5, sy + Math.sin(rot) * len * 0.5);
    ctx.stroke();
  }

  // Doughnut centre hole
  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.33, 0, Math.PI * 2);
  ctx.fill();

  // Progressive scalloped bite marks carved out of the doughnut!
  if (bitesTaken >= 1) {
    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.arc(-radius * 0.72, -radius * 0.2, radius * 0.44, 0, Math.PI * 2);
    ctx.arc(-radius * 0.58, radius * 0.25, radius * 0.36, 0, Math.PI * 2);
    ctx.fill();
  }
  if (bitesTaken >= 2) {
    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.arc(-radius * 0.18, -radius * 0.56, radius * 0.46, 0, Math.PI * 2);
    ctx.arc(-radius * 0.08, radius * 0.48, radius * 0.46, 0, Math.PI * 2);
    ctx.arc(-radius * 0.35, 0, radius * 0.48, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawCrumbs(
  ctx: CanvasRenderingContext2D,
  originX: number,
  originY: number,
  sinceBite: number,
  radius: number,
  icingColor: string
): void {
  if (sinceBite < 0 || sinceBite > 0.75) return;
  const p = sinceBite / 0.75;
  ctx.save();
  ctx.globalAlpha = Math.max(0, 1 - p);

  for (let i = 0; i < 6; i++) {
    const angle = -Math.PI * 0.85 + i * 0.42;
    const speed = radius * (0.9 + (i % 3) * 0.45);
    const cx = originX + Math.cos(angle) * speed * p;
    const cy = originY + Math.sin(angle) * speed * p + p * p * radius * 1.1;
    const size = Math.max(2.5, radius * (0.065 + (i % 2) * 0.03));
    ctx.fillStyle = i % 2 === 0 ? DOUGH_COLOR : icingColor;
    ctx.beginPath();
    ctx.arc(cx, cy, size, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function drawStandby(ctx: CanvasRenderingContext2D, s: StandbyRenderState): void {
  const minDim = Math.min(s.width, s.height);
  const cx = s.width / 2;
  const eyeY = s.height * 0.37;
  const eyeOffsetX = Math.min(s.width * 0.19, minDim * 0.42);
  const eyeW = Math.max(48, minDim * 0.21);
  const eyeH = Math.max(56, minDim * 0.25);
  const mouthY = eyeY + eyeH * 0.86;
  const donutR = Math.max(30, minDim * 0.135);

  const cycleIndex = Math.floor(s.t / DONUT_CYCLE_SEC);
  const phase = ((s.t % DONUT_CYCLE_SEC) + DONUT_CYCLE_SEC) % DONUT_CYCLE_SEC;
  const flavour = DONUT_FLAVOURS[cycleIndex % DONUT_FLAVOURS.length];

  // Determine bite stage and chewing/opening states inside the 10-second cycle
  // Bite 1 at 1.25s, Bite 2 at 2.45s, Bite 3 (all gone!) at 3.65s,
  // then a calm smiling pause before the next doughnut arrives.
  const bitesTaken = phase >= 3.65 ? 3 : phase >= 2.45 ? 2 : phase >= 1.25 ? 1 : 0;

  const isOpeningWide =
    (phase >= 0.92 && phase < 1.26) ||
    (phase >= 2.12 && phase < 2.46) ||
    (phase >= 3.32 && phase < 3.66);

  const isChewing =
    (phase >= 1.26 && phase < 2.05) ||
    (phase >= 2.46 && phase < 3.25) ||
    (phase >= 3.66 && phase < 4.75);

  const isSavouring = phase >= 4.75 && phase < 5.8;

  const chewBounce = isChewing ? Math.abs(Math.sin(s.t * 14)) * (eyeH * 0.06) : 0;

  // Doughnut glides in from the bottom-right, then dips toward the mouth on each bite
  const restDonutX = cx + eyeOffsetX * 0.72;
  const restDonutY = mouthY + donutR * 0.38 + Math.sin(s.t * 2.4) * 4;
  let donutX = restDonutX;
  let donutY = restDonutY;
  let donutTilt = Math.sin(s.t * 2.2) * 0.1;

  if (phase < 0.85) {
    const p = easeOutCubic(phase / 0.85);
    donutX = s.width + donutR * 1.4 + (restDonutX - (s.width + donutR * 1.4)) * p;
    donutY = restDonutY + (1 - p) * donutR * 0.7;
    donutTilt = (1 - p) * 0.6;
  } else if (isOpeningWide) {
    // Pull the doughnut close to Lil Timmy's mouth for a big chomp
    const biteStart = phase < 1.5 ? 0.92 : phase < 2.7 ? 2.12 : 3.32;
    const p = easeOutCubic((phase - biteStart) / 0.34);
    donutX = restDonutX + (cx + donutR * 0.28 - restDonutX) * p;
    donutY = restDonutY + (mouthY - restDonutY) * p;
    donutTilt = -0.18 * p;
  }

  // Eyes eagerly track the doughnut while waiting, or squish into happy ^ ^ arcs while chewing!
  const lookDx =
    bitesTaken < 3 && !isChewing ? eyeW * 0.14 : Math.sin(s.t * 1.1) * (eyeW * 0.05);
  const lookDy =
    bitesTaken < 3 && !isChewing ? eyeH * 0.14 : Math.cos(s.t * 0.9) * (eyeH * 0.03);

  ctx.save();
  ctx.shadowColor = s.eyeColor;
  ctx.shadowBlur = Math.max(12, minDim * 0.055);

  for (const side of [-1, 1] as const) {
    const ex = cx + side * eyeOffsetX + lookDx;
    const ey = eyeY - chewBounce + lookDy;

    if (isChewing || isSavouring) {
      // Happy ^ ^ munching eyes
      ctx.strokeStyle = s.eyeColor;
      ctx.lineWidth = Math.max(6, eyeW * 0.13);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(ex, ey + eyeH * 0.16, eyeW * 0.44, 1.15 * Math.PI, 1.85 * Math.PI);
      ctx.stroke();
    } else if (s.blinking) {
      ctx.strokeStyle = s.eyeColor;
      ctx.lineWidth = Math.max(5, eyeW * 0.11);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(ex - eyeW * 0.46, ey);
      ctx.lineTo(ex + eyeW * 0.46, ey);
      ctx.stroke();
    } else {
      // Big eager glowing eyes with a little sparkle
      ctx.fillStyle = s.eyeColor;
      roundRectPath(ctx, ex - eyeW / 2, ey - eyeH / 2, eyeW, eyeH, eyeW * 0.34);
      ctx.fill();

      ctx.save();
      ctx.shadowBlur = 0;
      ctx.fillStyle = WHITE;
      ctx.beginPath();
      ctx.arc(ex + eyeW * 0.14, ey - eyeH * 0.16, Math.max(4, eyeW * 0.11), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  // Rosy blushing cheeks while chewing or enjoying the snack
  if (isChewing || isSavouring) {
    ctx.save();
    ctx.shadowBlur = 0;
    ctx.fillStyle = CHEEK_PINK;
    ctx.globalAlpha = 0.35;
    for (const side of [-1, 1] as const) {
      ctx.beginPath();
      ctx.ellipse(
        cx + side * (eyeOffsetX + eyeW * 0.25),
        eyeY + eyeH * 0.44 - chewBounce * 0.5,
        eyeW * 0.26,
        eyeH * 0.12,
        0,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
    ctx.restore();
  }

  // Animated munching mouth
  ctx.strokeStyle = s.eyeColor;
  ctx.fillStyle = s.eyeColor;
  ctx.lineWidth = Math.max(4.5, eyeW * 0.085);
  ctx.lineCap = "round";
  if (isOpeningWide) {
    // Wide open "AHHH!" mouth ready for a bite
    const biteStart = phase < 1.5 ? 0.92 : phase < 2.7 ? 2.12 : 3.32;
    const openP = Math.min(1, (phase - biteStart) / 0.22);
    const mw = eyeW * (0.28 + 0.18 * openP);
    const mh = eyeH * (0.16 + 0.24 * openP);
    ctx.beginPath();
    ctx.ellipse(cx, mouthY, mw, mh, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (isChewing) {
    // Bouncy chewing "nom nom" mouth
    const chewH = Math.max(4, Math.abs(Math.sin(s.t * 14)) * eyeH * 0.14);
    ctx.beginPath();
    ctx.ellipse(cx, mouthY - chewBounce * 0.4, eyeW * 0.24, chewH, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // Happy little smile
    ctx.beginPath();
    ctx.arc(cx, mouthY - eyeH * 0.12, eyeW * 0.26, 0.18 * Math.PI, 0.82 * Math.PI);
    ctx.stroke();
  }

  ctx.restore();

  // Draw the frosted sprinkled doughnut!
  drawDonut(ctx, donutX, donutY, donutR, flavour, bitesTaken, s.bgColor, donutTilt);

  // Flying crumbs right after each chomp
  drawCrumbs(ctx, cx + donutR * 0.15, mouthY, phase - 1.25, donutR, flavour.icing);
  drawCrumbs(ctx, cx + donutR * 0.15, mouthY, phase - 2.45, donutR, flavour.icing);
  drawCrumbs(ctx, cx + donutR * 0.15, mouthY, phase - 3.65, donutR, flavour.icing);

  // Happy floating heart after finishing the whole doughnut!
  if (phase >= 3.7 && phase < 5.5) {
    const hp = (phase - 3.7) / 1.8;
    ctx.save();
    ctx.globalAlpha = Math.sin(hp * Math.PI);
    drawMiniHeart(
      ctx,
      cx + eyeOffsetX * 0.9 + Math.sin(hp * 6) * 8,
      eyeY - eyeH * 0.55 - hp * minDim * 0.16,
      Math.max(10, minDim * 0.032),
      CHEEK_PINK
    );
    ctx.restore();
  }
}
