import type { Element, ElementContent, Root } from "hast";

const MARKER = /\n(\d{1,9})[.)][ \t]+(?=\S)/g;

function trimEnd(content: ElementContent[]): ElementContent[] {
  while (content.length > 0) {
    const last = content.at(-1)!;
    if (last.type === "element" && last.tagName === "br") content.pop();
    else if (last.type === "text" && !last.value.trim()) content.pop();
    else break;
  }
  return content;
}

/** The list a paragraph's numbered lines make, leaving the lines before it in the paragraph. */
function splitParagraph(paragraph: Element): Element | null {
  const kept: ElementContent[] = [];
  const items: ElementContent[][] = [];
  let start: number | undefined;
  let current = kept;
  for (const child of paragraph.children) {
    if (child.type !== "text") {
      current.push(child);
      continue;
    }
    let from = 0;
    for (const marker of child.value.matchAll(MARKER)) {
      if (marker.index > from)
        current.push({ type: "text", value: child.value.slice(from, marker.index) });
      trimEnd(current);
      start ??= Number(marker[1]);
      current = [];
      items.push(current);
      from = marker.index + marker[0].length;
    }
    if (from < child.value.length) current.push({ type: "text", value: child.value.slice(from) });
  }
  if (start === undefined) return null;
  paragraph.children = trimEnd(kept);
  return {
    type: "element",
    tagName: "ol",
    properties: start === 1 ? {} : { start },
    children: items
      .flatMap((item): ElementContent[] => [
        { type: "text", value: "\n" },
        { type: "element", tagName: "li", properties: {}, children: trimEnd(item) },
      ])
      .concat({ type: "text", value: "\n" }),
  };
}

/**
 * CommonMark lets only a list starting at 1 interrupt a paragraph, so an agent's `**Label**` line
 * followed by `5. item` renders as one run-on paragraph. Agents mean a list there, so a
 * paragraph's numbered lines become one.
 */
export function separateOrderedLists(node: Root | Element) {
  const children = node.children as ElementContent[];
  for (let index = 0; index < children.length; index++) {
    const child = children[index]!;
    if (child.type !== "element") continue;
    if (child.tagName !== "p") {
      separateOrderedLists(child);
      continue;
    }
    const list = splitParagraph(child);
    if (!list) continue;
    children.splice(index + 1, 0, { type: "text", value: "\n" }, list);
    index += 2;
  }
}
