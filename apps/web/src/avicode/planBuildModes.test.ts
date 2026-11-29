import { describe, expect, it } from "vite-plus/test";

import {
  resolveComposerInteractionMode,
  shouldShowPlanFollowUpPrompt,
} from "../components/ChatView.logic";
import { resolvePlanFollowUpSubmission } from "../proposedPlan";

describe("plan and build modes", () => {
  it("offers plan mode without a setting, only to providers that support it", () => {
    expect(
      resolveComposerInteractionMode({
        provider: { showInteractionModeToggle: true },
        interactionMode: "plan",
      }),
    ).toEqual({ enabled: true, interactionMode: "plan" });
    // Providers that never declare support would silently ignore plan mode.
    expect(resolveComposerInteractionMode({ provider: {}, interactionMode: "plan" })).toEqual({
      enabled: false,
      interactionMode: "default",
    });
  });

  it("offers Implement only for a settled, active plan in plan mode", () => {
    const ready = {
      pendingUserInputCount: 0,
      interactionMode: "plan" as const,
      latestTurnSettled: true,
      hasActionableProposedPlan: true,
      hasComposerAttachments: false,
    };
    expect(shouldShowPlanFollowUpPrompt(ready)).toBe(true);
    expect(shouldShowPlanFollowUpPrompt({ ...ready, interactionMode: "default" })).toBe(false);
    expect(shouldShowPlanFollowUpPrompt({ ...ready, latestTurnSettled: false })).toBe(false);
  });

  it("refines in plan mode with feedback and implements in build mode without it", () => {
    expect(resolvePlanFollowUpSubmission({ draftText: " tweak ", planMarkdown: "# P" })).toEqual({
      text: "tweak",
      interactionMode: "plan",
    });
    expect(
      resolvePlanFollowUpSubmission({ draftText: "", planMarkdown: "# P" }).interactionMode,
    ).toBe("default");
  });
});
