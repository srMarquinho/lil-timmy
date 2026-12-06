import { describe, expect, it } from "vitest";
import { STRINGS } from "../../robot/i18n.ts";
import { PET_SHORTCUT_BY_KEY } from "../shortcuts.ts";
import {
  BLE_ERROR_STRING_KEY,
  CHAT_BAR_LABELS,
  QUICK_CHIP_PROMPTS,
  SETTINGS_LABELS,
} from "../uiLabels.ts";

describe("uiLabels and shortcuts utils", () => {
  it("provides matching bilingual keys for SettingsDrawer and ChatBar labels", () => {
    expect(Object.keys(SETTINGS_LABELS.en).sort()).toEqual(
      Object.keys(SETTINGS_LABELS.pt).sort()
    );
    expect(Object.keys(CHAT_BAR_LABELS.en).sort()).toEqual(
      Object.keys(CHAT_BAR_LABELS.pt).sort()
    );
    expect(SETTINGS_LABELS.en.autoVoiceLabel).toBe("Auto");
    expect(SETTINGS_LABELS.pt.autoVoiceLabel).toBe("Automática");
    expect(CHAT_BAR_LABELS.en.facesTitle).toBe("Faces");
    expect(CHAT_BAR_LABELS.pt.facesTitle).toBe("Caras");
  });

  it("provides bilingual quick chip prompts", () => {
    expect(QUICK_CHIP_PROMPTS.en).toEqual({ dance: "dance", joke: "tell me a joke" });
    expect(QUICK_CHIP_PROMPTS.pt).toEqual({ dance: "dança", joke: "conta uma piada" });
  });

  it("maps every BLE error kind to a valid bilingual STRINGS entry", () => {
    expect(STRINGS.en[BLE_ERROR_STRING_KEY.cancelled]).toBe(STRINGS.en.bleCancelled);
    expect(STRINGS.en[BLE_ERROR_STRING_KEY.unsupported]).toBe(STRINGS.en.bleUnsupported);
    expect(STRINGS.pt[BLE_ERROR_STRING_KEY.failed]).toBe(STRINGS.pt.bleFailed);
  });

  it("maps laptop number keys 1-6 to touch petting spots", () => {
    expect(PET_SHORTCUT_BY_KEY).toEqual({
      "1": "head",
      "2": "left_cheek",
      "3": "right_cheek",
      "4": "back",
      "5": "stroke",
      "6": "double_tap",
    });
  });
});
