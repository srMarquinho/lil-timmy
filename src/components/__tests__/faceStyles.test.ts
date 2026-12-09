import { describe, expect, it } from "vitest";
import { EXPRESSIONS, EXPRESSION_META, FACE_STYLES, FACE_STYLE_LABELS } from "../../robot/i18n.ts";
import { drawSpiral } from "../faceDrawing.ts";
import { drawFaceByStyle } from "../faceStyles.ts";

describe("Bilingual expression catalog", () => {
  it("provides clean EN + PT-BR face style names without number prefixes", () => {
    for (const style of FACE_STYLES) {
      for (const lang of ["en", "pt"] as const) {
        const label = FACE_STYLE_LABELS[lang][style];
        expect(label.length).toBeGreaterThan(0);
        expect(label).not.toMatch(/^\d+\./);
      }
    }
  });

  it("provides 100 expressions with emoji and EN + PT-BR labels", () => {
    expect(EXPRESSIONS).toHaveLength(100);
    for (const exp of EXPRESSIONS) {
      expect(EXPRESSION_META[exp].emoji.length).toBeGreaterThan(0);
      expect(EXPRESSION_META[exp].en.length).toBeGreaterThan(0);
      expect(EXPRESSION_META[exp].pt.length).toBeGreaterThan(0);
    }
  });

  it("renders all 100 expressions across all 7 styles without errors and distinguishes new Cozmo faces", () => {
    const createMockCtx = () => {
      const ops: string[] = [];
      const ctx = {
        fillStyle: "",
        strokeStyle: "",
        lineWidth: 1,
        lineCap: "butt",
        lineJoin: "miter",
        shadowColor: "",
        shadowBlur: 0,
        globalAlpha: 1,
        font: "",
        textAlign: "left",
        textBaseline: "alphabetic",
        save: () => ops.push("save"),
        restore: () => ops.push("restore"),
        beginPath: () => ops.push("beginPath"),
        closePath: () => ops.push("closePath"),
        moveTo: () => ops.push("moveTo"),
        lineTo: () => ops.push("lineTo"),
        arc: () => ops.push("arc"),
        arcTo: () => ops.push("arcTo"),
        ellipse: () => ops.push("ellipse"),
        bezierCurveTo: () => ops.push("bezierCurveTo"),
        quadraticCurveTo: () => ops.push("quadraticCurveTo"),
        fill: () => ops.push("fill"),
        stroke: () => ops.push("stroke"),
        fillRect: () => ops.push("fillRect"),
        fillText: (_txt: string) => ops.push(`fillText:${_txt}`),
        translate: () => ops.push("translate"),
        rotate: () => ops.push("rotate"),
        scale: () => ops.push("scale"),
        clip: () => ops.push("clip"),
        createLinearGradient: () => ({ addColorStop: () => {} }),
      };
      return { ctx: ctx as unknown as CanvasRenderingContext2D, ops };
    };

    for (const style of FACE_STYLES) {
      for (const expression of EXPRESSIONS) {
        for (const isSpeaking of [false, true]) {
          const { ctx } = createMockCtx();
          expect(() =>
            drawFaceByStyle(ctx, style, {
              width: 800,
              height: 450,
              expression,
              isSpeaking,
              eyeColor: "#50d2ff",
              bgColor: "#121622",
              blinking: false,
              t: 1.25,
            })
          ).not.toThrow();
        }
      }
    }

    const traceCozmo = (expression: (typeof EXPRESSIONS)[number]) => {
      const { ctx, ops } = createMockCtx();
      drawFaceByStyle(ctx, "cozmo", {
        width: 800,
        height: 450,
        expression,
        isSpeaking: false,
        eyeColor: "#50d2ff",
        bgColor: "#121622",
        blinking: false,
        t: 1.25,
      });
      return ops.join(",");
    };

    const neutralTrace = traceCozmo("neutral");
    for (const exp of [
      "battery_low",
      "laser",
      "ninja",
      "glitch",
      "cat",
      "fire",
      "money",
      "dead",
      "radar",
      "frozen",
      "king",
      "crying",
      "gamer",
      "hungry",
      "detective",
      "lightning",
      "astronaut",
      "wizard",
      "dino",
      "charging",
      "rainbow",
      "tornado",
      "clown",
      "soccer",
      "rocket",
      "shark",
      "unicorn",
      "frog",
      "cyberpunk",
      "matrix",
      "disco",
      "pumpkin",
      "samurai",
      "fox",
      "owl",
      "spider",
      "dj",
      "birthday",
      "pizza",
      "black_hole",
      "trophy",
    ] as const) {
      expect(traceCozmo(exp)).not.toBe(neutralTrace);
    }
  });

  it("draws spirals with 42 steps by default and supports a custom step count", () => {
    const countLineTos = (steps?: number) => {
      let lineToCalls = 0;
      const ctx = {
        lineWidth: 1,
        lineCap: "butt",
        beginPath: () => {},
        moveTo: () => {},
        lineTo: () => {
          lineToCalls++;
        },
        stroke: () => {},
      } as unknown as CanvasRenderingContext2D;
      drawSpiral(ctx, 100, 100, 30, 0, 4, steps);
      return lineToCalls;
    };

    expect(countLineTos()).toBe(42);
    expect(countLineTos(36)).toBe(36);
  });
});
