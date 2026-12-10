import { describe, expect, it } from "vitest";
import { isTextEntryElement } from "../useScrollFocusedFieldIntoView.ts";

describe("isTextEntryElement", () => {
  it("returns true for text-entry inputs, selects, and textareas", () => {
    expect(isTextEntryElement({ tagName: "INPUT", type: "text" })).toBe(true);
    expect(isTextEntryElement({ tagName: "INPUT", type: "password" })).toBe(true);
    expect(isTextEntryElement({ tagName: "SELECT" })).toBe(true);
    expect(isTextEntryElement({ tagName: "TEXTAREA" })).toBe(true);
  });

  it("returns false for non-text inputs and buttons", () => {
    expect(isTextEntryElement({ tagName: "INPUT", type: "checkbox" })).toBe(false);
    expect(isTextEntryElement({ tagName: "INPUT", type: "range" })).toBe(false);
    expect(isTextEntryElement({ tagName: "INPUT", type: "color" })).toBe(false);
    expect(isTextEntryElement({ tagName: "INPUT", type: "button" })).toBe(false);
    expect(isTextEntryElement({ tagName: "BUTTON" })).toBe(false);
  });
});
