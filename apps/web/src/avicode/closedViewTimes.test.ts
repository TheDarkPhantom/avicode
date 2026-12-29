import { scopeThreadRef } from "@t3tools/client-runtime/environment";
import { type EnvironmentId, ThreadId } from "@t3tools/contracts/baseSchemas";
import { beforeEach, expect, it, vi } from "vite-plus/test";

import { useClosedViewStore } from "../closedViewStore";
import { newestClosedViewAt } from "./closedViewTimes";

const view = (threadId: string) =>
  ({
    kind: "panel-tab",
    threadRef: scopeThreadRef("env" as EnvironmentId, ThreadId.make(threadId)),
    surface: { kind: "diff", id: "diff" },
  }) as const;

beforeEach(() => {
  vi.useRealTimers();
  useClosedViewStore.setState({ entries: [] });
});

it("dates the closed views by the newest one still listed", () => {
  const entries = () => useClosedViewStore.getState().entries;
  expect(newestClosedViewAt(entries())).toBeNull();
  vi.useFakeTimers({ now: 1_000 });
  useClosedViewStore.getState().remember(view("a"));
  vi.setSystemTime(2_000);
  const newest = useClosedViewStore.getState().remember(view("b"));
  expect(newestClosedViewAt(entries())).toBe(2_000);
  useClosedViewStore.getState().remove(newest);
  expect(newestClosedViewAt(entries())).toBe(1_000);
});

it("counts views closed before times were kept as the oldest", () => {
  expect(newestClosedViewAt([{ id: "from-an-earlier-version" }])).toBe(0);
});
