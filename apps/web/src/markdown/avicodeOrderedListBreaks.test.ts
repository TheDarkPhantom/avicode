import type { Element, Root } from "hast";
import { toHtml } from "hast-util-to-html";
import { describe, expect, it } from "vite-plus/test";

import { wordsHast, type WordsHastOptions } from "./wordsHast";

const ASSISTANT: WordsHastOptions = {
  math: false,
  breaks: false,
  escapeHtml: false,
  insights: false,
  extensions: {},
};

const hast = (markdown: string, options: Partial<WordsHastOptions> = {}) =>
  wordsHast(markdown, { ...ASSISTANT, ...options });
const html = (markdown: string, options: Partial<WordsHastOptions> = {}) =>
  toHtml(hast(markdown, options));

const elements = (node: Root | Element, tagName: string): Element[] =>
  node.children.flatMap((child) =>
    child.type === "element"
      ? [...(child.tagName === tagName ? [child] : []), ...elements(child, tagName)]
      : [],
  );

describe("numbered lists under a line of text", () => {
  it("opens the list a label line would otherwise swallow", () => {
    expect(html("**KPI tiles**\n5. a *b*\nmore\n6. c")).toBe(
      '<p dir="ltr"><strong>KPI tiles</strong></p>\n<ol start="5" dir="ltr">\n<li>a <em>b</em>\nmore</li>\n<li>c</li>\n</ol>',
    );
  });

  it("drops the line break before the list when soft breaks show", () => {
    const output = html("**Close**\n25. a", { breaks: true });
    expect(output).toContain("<strong>Close</strong></p>");
    expect(output).not.toContain("<br>");
  });

  it("keeps the list inside its quote", () => {
    const quote = elements(hast("> **Close**\n> 25. a\n> 26. b"), "blockquote")[0]!;
    expect(elements(quote, "ol")[0]?.properties.start).toBe(25);
    expect(elements(quote, "li")).toHaveLength(2);
  });

  it("leaves code, user messages and PR bodies as written", () => {
    expect(elements(hast("```\nx\n5. y\n```"), "ol")).toEqual([]);
    expect(elements(hast("x\n5. y", { extensions: { userMessage: true } }), "ol")).toEqual([]);
    const changeRequest = {
      provider: "github",
      url: "https://github.com/a/b/pull/1",
      autolinks: null,
    };
    expect(elements(hast("x\n5. y", { extensions: { changeRequest } }), "ol")).toEqual([]);
  });

  it("leaves a list that starts at 1 as Words renders it", () => {
    expect(html("**A**\n1. a\n2. b")).toBe(
      '<p dir="ltr"><strong>A</strong></p>\n<ol dir="ltr">\n<li>a</li>\n<li>b</li>\n</ol>',
    );
  });
});
