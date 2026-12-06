import { describe, expect, it } from "vitest";
import { getMicButtonDisplay } from "../TopHud.presenter.ts";

describe("TopHud mic button display", () => {
  it("shows clear ON and OFF labels and titles in English", () => {
    const off = getMicButtonDisplay(false, "en");
    const on = getMicButtonDisplay(true, "en");

    expect(off.label).toBe("Mic Off");
    expect(on.label).toBe("Mic On");
    expect(off.label).not.toBe(on.label);
    expect(off.title).toContain("OFF");
    expect(on.title).toContain("ON");
  });

  it("shows clear ON and OFF labels and titles in Brazilian Portuguese", () => {
    const off = getMicButtonDisplay(false, "pt");
    const on = getMicButtonDisplay(true, "pt");

    expect(off.label).toBe("Mic Off");
    expect(on.label).toBe("Ouvindo");
    expect(off.label).not.toBe(on.label);
    expect(off.title).toContain("DESLIGADO");
    expect(on.title).toContain("LIGADO");
  });
});
