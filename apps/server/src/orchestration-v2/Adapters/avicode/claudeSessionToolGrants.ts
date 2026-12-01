/**
 * Avi Code addition: Claude asks about tools again in Plan mode and after an idle release, so
 * Avi Code keeps "Always allow this session" per thread. Only tool-wide rules count, never shell.
 */
import type { CanUseTool, PermissionUpdate } from "@anthropic-ai/claude-agent-sdk";

const SHELL_TOOLS: ReadonlySet<string> = new Set(["Bash", "PowerShell"]);

type GrantAsk = Pick<Parameters<CanUseTool>[2], "matchedAskRule" | "suppressAlwaysAllowRule">;

export function makeClaudeSessionToolGrants() {
  const toolsByThread = new Map<string, Set<string>>();
  return {
    remember(threadId: string, updates: ReadonlyArray<PermissionUpdate> | undefined): void {
      for (const update of updates ?? []) {
        if (update.type !== "addRules" || update.behavior !== "allow") continue;
        for (const rule of update.rules) {
          if (rule.ruleContent !== undefined || SHELL_TOOLS.has(rule.toolName)) continue;
          const tools = toolsByThread.get(threadId) ?? new Set<string>();
          tools.add(rule.toolName);
          toolsByThread.set(threadId, tools);
        }
      }
    },
    allows(threadId: string, toolName: string, ask: GrantAsk): boolean {
      return (
        ask.matchedAskRule === undefined &&
        ask.suppressAlwaysAllowRule !== true &&
        toolsByThread.get(threadId)?.has(toolName) === true
      );
    },
  };
}
