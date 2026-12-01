import { describe, expect, test } from "bun:test";
import { prefersMarkdown } from "@/features/agents/lib/content-negotiation";

describe("prefersMarkdown", () => {
  test("accepts an explicit Markdown request", () => {
    expect(prefersMarkdown("text/markdown")).toBe(true);
  });

  test("prefers Markdown when it outranks HTML", () => {
    expect(prefersMarkdown("text/html;q=0.5, text/markdown")).toBe(true);
    expect(prefersMarkdown("text/markdown, text/html")).toBe(true);
  });

  test("keeps HTML for browsers and HTML-first agents", () => {
    expect(
      prefersMarkdown(
        "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      ),
    ).toBe(false);
    expect(prefersMarkdown("text/html, text/markdown;q=0.5")).toBe(false);
  });

  test("ignores missing, empty and refused Markdown", () => {
    expect(prefersMarkdown(null)).toBe(false);
    expect(prefersMarkdown("")).toBe(false);
    expect(prefersMarkdown("text/markdown;q=0")).toBe(false);
  });
});
