import { describe, expect, it } from "vitest";
import { REMOTE_LABELS } from "../remoteLabels.ts";

function collectLeafPaths(obj: Record<string, unknown>, prefix = ""): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === "object") {
      Object.assign(result, collectLeafPaths(value as Record<string, unknown>, path));
    } else {
      result[path] = value;
    }
  }
  return result;
}

describe("REMOTE_LABELS", () => {
  it("has matching keys and non-empty strings in English and Brazilian Portuguese", () => {
    const enLeaves = collectLeafPaths(REMOTE_LABELS.en as unknown as Record<string, unknown>);
    const ptLeaves = collectLeafPaths(REMOTE_LABELS.pt as unknown as Record<string, unknown>);

    expect(Object.keys(enLeaves).sort()).toEqual(Object.keys(ptLeaves).sort());

    for (const [path, value] of Object.entries(enLeaves)) {
      expect(typeof value, `en.${path}`).toBe("string");
      expect((value as string).trim().length, `en.${path}`).toBeGreaterThan(0);
      expect(typeof ptLeaves[path], `pt.${path}`).toBe("string");
      expect((ptLeaves[path] as string).trim().length, `pt.${path}`).toBeGreaterThan(0);
    }
  });
});
