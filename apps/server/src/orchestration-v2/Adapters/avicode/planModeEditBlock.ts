/**
 * Avi Code addition: Claude cannot edit files during a plan turn.
 *
 * Upstream asks before each Plan-mode write, so accepting lets the model implement the plan
 * inside the plan turn. Commands still go to the approval prompt so planning can run tests.
 */
import type { ProviderInteractionMode } from "@t3tools/contracts/providerPolicy";

const PLAN_MODE_DENIED_TOOLS: ReadonlySet<string> = new Set(["Edit", "Write", "NotebookEdit"]);

export const PLAN_MODE_EDIT_DENIED_MESSAGE =
  "Plan mode is active: file modifications are not allowed. Present your plan with ExitPlanMode and end your turn; the user decides whether to implement it.";

export function planModeEditDenial(
  interactionMode: ProviderInteractionMode | undefined,
  toolName: string,
): string | undefined {
  return interactionMode === "plan" && PLAN_MODE_DENIED_TOOLS.has(toolName)
    ? PLAN_MODE_EDIT_DENIED_MESSAGE
    : undefined;
}
