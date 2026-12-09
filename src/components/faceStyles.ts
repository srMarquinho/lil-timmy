// Seven animated robot face styles — picks the right style renderer for Lil Timmy!
// Every style uses the user's eyeColor & bgColor and handles all 100 expressions + speaking.

import type { Expression, FaceStyle } from "../types.ts";
import type { FaceRenderState } from "./faceDrawing.ts";
import { drawAnime } from "./faceStyles/anime.ts";
import { drawCartoon } from "./faceStyles/cartoon.ts";
import { drawClassic } from "./faceStyles/classic.ts";
import { drawCozmo } from "./faceStyles/cozmo.ts";
import { drawMech } from "./faceStyles/mech.ts";
import { drawPixel } from "./faceStyles/pixel.ts";
import { drawVisor } from "./faceStyles/visor.ts";

export type { FaceRenderState } from "./faceDrawing.ts";

const STYLE_RENDERERS: Record<FaceStyle, (ctx: CanvasRenderingContext2D, s: FaceRenderState) => void> = {
  cozmo: drawCozmo,
  anime: drawAnime,
  pixel: drawPixel,
  visor: drawVisor,
  cartoon: drawCartoon,
  mech: drawMech,
  classic: drawClassic,
};

const BASE_EXPRESSION_MAP: Partial<Record<Expression, Expression>> = {
  angry: "annoyed",
  wink: "happy",
  laugh: "excited",
  dizzy: "surprised",
  cool: "happy",
  starry: "love",
  silly: "excited",
  shy: "happy",
  scared: "surprised",
  skeptical: "thinking",
  dead: "sleepy",
  money: "excited",
  ninja: "annoyed",
  laser: "excited",
  glitch: "surprised",
  loading: "thinking",
  battery_low: "sleepy",
  music: "happy",
  party: "excited",
  puppy: "love",
  mind_blown: "surprised",
  nerd: "thinking",
  pirate: "happy",
  alien: "surprised",
  fire: "excited",
  cat: "happy",
  radar: "thinking",
  frozen: "surprised",
  ghost: "surprised",
  king: "happy",
  superhero: "excited",
  hypnotized: "surprised",
  crying: "sad",
  vampire: "annoyed",
  devil: "annoyed",
  angel: "happy",
  gamer: "excited",
  hungry: "excited",
  detective: "thinking",
  lightning: "excited",
  astronaut: "excited",
  wizard: "thinking",
  dino: "annoyed",
  cowboy: "happy",
  knight: "annoyed",
  charging: "happy",
  rainbow: "happy",
  tornado: "surprised",
  dragon: "annoyed",
  chef: "happy",
  clown: "excited",
  zombie: "sleepy",
  soccer: "excited",
  rocket: "excited",
  karate: "annoyed",
  shark: "annoyed",
  unicorn: "happy",
  dog: "happy",
  panda: "happy",
  frog: "excited",
  bee: "happy",
  octopus: "thinking",
  cyberpunk: "annoyed",
  matrix: "thinking",
  volcano: "annoyed",
  disco: "excited",
  snowman: "happy",
  pumpkin: "surprised",
  samurai: "annoyed",
  mermaid: "love",
  fox: "happy",
  owl: "thinking",
  bunny: "happy",
  lion: "annoyed",
  penguin: "happy",
  butterfly: "love",
  spider: "surprised",
  mummy: "sleepy",
  pharaoh: "annoyed",
  viking: "annoyed",
  dj: "excited",
  scientist: "thinking",
  basketball: "excited",
  skateboard: "excited",
  birthday: "excited",
  pizza: "happy",
  ice_cream: "happy",
  galaxy: "surprised",
  black_hole: "surprised",
  trophy: "excited",
};

export function drawFaceByStyle(
  ctx: CanvasRenderingContext2D,
  style: FaceStyle,
  state: FaceRenderState
): void {
  if (style === "cozmo") {
    drawCozmo(ctx, state);
    return;
  }
  const renderer = STYLE_RENDERERS[style] ?? drawCozmo;
  const mappedExpression = BASE_EXPRESSION_MAP[state.expression] ?? state.expression;
  renderer(ctx, { ...state, expression: mappedExpression });
}
