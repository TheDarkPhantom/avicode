import { describe, expect, it } from "vite-plus/test";

import { PLAN_MODE_EDIT_DENIED_MESSAGE, planModeEditDenial } from "./planModeEditBlock.ts";

describe("planModeEditDenial", () => {
  it.each(["Edit", "Write", "NotebookEdit"])("denies %s in plan mode", (toolName) => {
    expect(planModeEditDenial("plan", toolName)).toBe(PLAN_MODE_EDIT_DENIED_MESSAGE);
  });

  it("leaves commands and reads to the approval flow in plan mode", () => {
    expect(planModeEditDenial("plan", "Bash")).toBeUndefined();
    expect(planModeEditDenial("plan", "Read")).toBeUndefined();
  });

  it("allows edits outside plan mode", () => {
    expect(planModeEditDenial("default", "Edit")).toBeUndefined();
    expect(planModeEditDenial(undefined, "Write")).toBeUndefined();
  });
});
