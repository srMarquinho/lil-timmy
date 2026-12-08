import { describe, expect, it, vi } from "vitest";
import {
  applyNameDraftChange,
  commitNameDraft,
  getNameInputValue,
} from "../SettingsDrawer.presenter.ts";

describe("SettingsDrawer name draft helpers", () => {
  it("lets the user clear the Robot Name box without snapping back to Lil Timmy", () => {
    const saveName = vi.fn();

    const clearedDraft = applyNameDraftChange("", saveName);
    expect(clearedDraft).toBe("");
    expect(getNameInputValue(clearedDraft, "Lil Timmy")).toBe("");
    expect(saveName).not.toHaveBeenCalled();

    const whitespaceDraft = applyNameDraftChange("   ", saveName);
    expect(whitespaceDraft).toBe("   ");
    expect(getNameInputValue(whitespaceDraft, "Lil Timmy")).toBe("   ");
    expect(saveName).not.toHaveBeenCalled();
  });

  it("saves non-empty names immediately while preserving spaces as the user types", () => {
    const saveName = vi.fn();

    const firstWord = applyNameDraftChange("Robo ", saveName);
    expect(firstWord).toBe("Robo ");
    expect(getNameInputValue(firstWord, "Robo")).toBe("Robo ");
    expect(saveName).toHaveBeenCalledWith("Robo ");

    const fullName = applyNameDraftChange("Robo Dog", saveName);
    expect(fullName).toBe("Robo Dog");
    expect(getNameInputValue(fullName, "Robo Dog")).toBe("Robo Dog");
    expect(saveName).toHaveBeenCalledWith("Robo Dog");
  });

  it("commits the draft on blur and restores the default if left blank", () => {
    const saveName = vi.fn();

    expect(commitNameDraft("", saveName)).toBeNull();
    expect(saveName).toHaveBeenCalledWith("");
    expect(getNameInputValue(null, "Lil Timmy")).toBe("Lil Timmy");

    saveName.mockClear();
    expect(commitNameDraft(null, saveName)).toBeNull();
    expect(saveName).not.toHaveBeenCalled();
  });
});
