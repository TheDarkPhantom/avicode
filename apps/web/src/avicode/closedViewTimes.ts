import { type ClosedViewEntry, useClosedViewStore } from "../closedViewStore";
import { resolveStorage } from "../lib/storage";

const STORAGE_KEY = "avicode:closed-view-times:v1";
const storage = resolveStorage(typeof window !== "undefined" ? window.localStorage : undefined);

function readTimes(): Record<string, number> {
  try {
    const parsed: unknown = JSON.parse(String(storage.getItem(STORAGE_KEY) ?? "{}"));
    return parsed && typeof parsed === "object" ? (parsed as Record<string, number>) : {};
  } catch {
    return {};
  }
}

let times = readTimes();

/** Stamps entries as they are closed; ids already present when this loads keep no time. */
function trackClosedViewTimes(
  entries: ReadonlyArray<Pick<ClosedViewEntry, "id">>,
  previous: ReadonlyArray<Pick<ClosedViewEntry, "id">>,
  now: number,
): void {
  const previousIds = new Set(previous.map((entry) => entry.id));
  const next: Record<string, number> = {};
  for (const { id } of entries) {
    const at = times[id] ?? (previousIds.has(id) ? undefined : now);
    if (at !== undefined) next[id] = at;
  }
  times = next;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Without storage the times last for this session.
  }
}

useClosedViewStore.subscribe((state, previous) => {
  // Hydration fills the list with views closed in an earlier session, not new closes.
  if (!useClosedViewStore.persist.hasHydrated() || state.entries === previous.entries) return;
  trackClosedViewTimes(state.entries, previous.entries, Date.now());
});

/** Epoch ms of the newest closed view, 0 when it predates these times, null when there is none. */
export function newestClosedViewAt(
  entries: ReadonlyArray<Pick<ClosedViewEntry, "id">>,
): number | null {
  if (entries.length === 0) return null;
  return Math.max(...entries.map((entry) => times[entry.id] ?? 0));
}
