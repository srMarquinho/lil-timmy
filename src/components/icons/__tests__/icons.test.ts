import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import * as Icons from "../index.tsx";

describe("monochrome SVG icons", () => {
  const iconEntries = Object.entries(Icons).filter(([, fn]) => typeof fn === "function");

  it("exports a complete set of monochrome stroke icons", () => {
    expect(iconEntries.length).toBeGreaterThanOrEqual(20);
  });

  it("renders every icon as a monochrome currentColor SVG with no hardcoded colors", () => {
    for (const [name, IconComponent] of iconEntries) {
      const html = renderToStaticMarkup(IconComponent({ size: 16 }));
      expect(html, `${name} should render an <svg>`).toContain("<svg");
      expect(html, `${name} should use stroke="currentColor"`).toContain('stroke="currentColor"');
      expect(html, `${name} should use fill="none"`).toContain('fill="none"');
      expect(html, `${name} should be aria-hidden`).toContain('aria-hidden="true"');
    }
  });

  it("renders a slash line on MicOffIcon but not on MicIcon", () => {
    const onHtml = renderToStaticMarkup(Icons.MicIcon({}));
    const offHtml = renderToStaticMarkup(Icons.MicOffIcon({}));

    expect(onHtml).not.toContain('x1="3" y1="3" x2="21" y2="21"');
    expect(offHtml).toContain('x1="3" y1="3" x2="21" y2="21"');
  });

  it("renders a slash line on CameraOffIcon but not on CameraIcon", () => {
    const onHtml = renderToStaticMarkup(Icons.CameraIcon({}));
    const offHtml = renderToStaticMarkup(Icons.CameraOffIcon({}));

    expect(onHtml).not.toContain('x1="3" y1="3" x2="21" y2="21"');
    expect(offHtml).toContain('x1="3" y1="3" x2="21" y2="21"');
  });
});
