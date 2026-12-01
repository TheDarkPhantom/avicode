import { describe, expect, it } from "vite-plus/test";

import { makeClaudeSessionToolGrants } from "./claudeSessionToolGrants.ts";

const SQL = "mcp__supabase__execute_sql";
const allowRules = (...rules: Array<{ toolName: string; ruleContent?: string }>) => [
  { type: "addRules" as const, rules, behavior: "allow" as const, destination: "session" as const },
];

describe("makeClaudeSessionToolGrants", () => {
  it("allows a tool-wide grant again in the same thread only", () => {
    const grants = makeClaudeSessionToolGrants();
    grants.remember("thread-a", allowRules({ toolName: SQL }));
    expect(grants.allows("thread-a", SQL, {})).toBe(true);
    expect(grants.allows("thread-a", "mcp__supabase__apply_migration", {})).toBe(false);
    expect(grants.allows("thread-b", SQL, {})).toBe(false);
  });

  it("ignores narrowed rules, shell tools, deny rules and other updates", () => {
    const grants = makeClaudeSessionToolGrants();
    grants.remember("thread", [
      ...allowRules({ toolName: "WebFetch", ruleContent: "domain:example.com" }),
      ...allowRules({ toolName: "Bash" }, { toolName: "PowerShell" }),
      {
        type: "addRules",
        rules: [{ toolName: SQL }],
        behavior: "deny",
        destination: "session",
      },
      { type: "setMode", mode: "acceptEdits", destination: "session" },
    ]);
    grants.remember("thread", undefined);
    for (const toolName of ["WebFetch", "Bash", "PowerShell", SQL]) {
      expect(grants.allows("thread", toolName, {})).toBe(false);
    }
  });

  it("still asks when an ask rule matched or the CLI refuses standing grants", () => {
    const grants = makeClaudeSessionToolGrants();
    grants.remember("thread", allowRules({ toolName: SQL }));
    const matchedAskRule = { source: "userSettings", toolName: SQL };
    expect(grants.allows("thread", SQL, { matchedAskRule })).toBe(false);
    expect(grants.allows("thread", SQL, { suppressAlwaysAllowRule: true })).toBe(false);
  });
});
