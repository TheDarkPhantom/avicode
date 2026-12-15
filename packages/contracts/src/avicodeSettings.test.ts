import { describe, expect, it } from "vite-plus/test";
import * as Schema from "effect/Schema";

import {
  AVICODE_CHIP_MAX,
  AVICODE_CHIP_MAX_LABEL_CHARS,
  AVICODE_CHIP_MAX_TEXT_CHARS,
  DEFAULT_AVICODE_CHIPS,
} from "./avicodeSettings.ts";
import { ClientSettingsSchema } from "./settings.ts";

const decodeClientSettings = Schema.decodeUnknownSync(ClientSettingsSchema);
const decodeChips = (aviCodeChips: unknown) => decodeClientSettings({ aviCodeChips }).aviCodeChips;

const chip = (overrides: Partial<Record<"id" | "label" | "color" | "text", string>> = {}) => ({
  id: "ship",
  label: "ship",
  color: "green",
  text: "ship it",
  ...overrides,
});

describe("aviCodeChips", () => {
  it("seeds the two starter chips", () => {
    expect(decodeClientSettings({}).aviCodeChips).toEqual([
      { id: "pr-merge", label: "pr merge", color: "green", text: "pr merge and deploy" },
      { id: "no-deploy", label: "no deploy", color: "orange", text: "pr merge dont deploy" },
    ]);
    expect(DEFAULT_AVICODE_CHIPS).toHaveLength(2);
  });

  it("keeps an empty list once the user removes every chip", () => {
    expect(decodeClientSettings({ aviCodeChips: [] }).aviCodeChips).toEqual([]);
  });

  it("accepts an unknown colour token", () => {
    expect(decodeChips([chip({ color: "mauve" })])).toEqual([chip({ color: "mauve" })]);
  });

  it("caps the chip count", () => {
    const chips = Array.from({ length: AVICODE_CHIP_MAX }, (_, index) =>
      chip({ id: `chip-${index}` }),
    );
    expect(decodeChips(chips)).toHaveLength(AVICODE_CHIP_MAX);
    expect(() => decodeChips([...chips, chip({ id: "one-more" })])).toThrow();
  });

  it("caps label and message length", () => {
    const longLabel = "x".repeat(AVICODE_CHIP_MAX_LABEL_CHARS + 1);
    const longText = "x".repeat(AVICODE_CHIP_MAX_TEXT_CHARS + 1);
    expect(AVICODE_CHIP_MAX_TEXT_CHARS).toBe(2000);
    expect(() => decodeChips([chip({ label: longLabel })])).toThrow();
    expect(() => decodeChips([chip({ text: longText })])).toThrow();
  });

  it("rejects a blank label or message", () => {
    expect(() => decodeChips([chip({ label: "  " })])).toThrow();
    expect(() => decodeChips([chip({ text: "" })])).toThrow();
  });
});
