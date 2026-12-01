import { describe, expect, test } from "bun:test";
import { llmsTxt } from "@/features/agents/lib/llms-txt";

describe("llmsTxt", () => {
  const body = llmsTxt();
  const lines = body.split("\n");

  test("follows the llms.txt structure", () => {
    expect(lines[0]).toBe("# Avenoir");
    expect(lines.filter((line) => line.startsWith("# "))).toHaveLength(1);
    expect(lines[2].startsWith("> ")).toBe(true);
  });

  test("keeps free-form guidance before the first H2 section", () => {
    const firstSection = body.indexOf("\n## ");
    expect(body.indexOf("when to use")).toBeGreaterThan(0);
    expect(body.indexOf("when to use")).toBeLessThan(firstSection);
    expect(body.indexOf("how to use")).toBeLessThan(firstSection);
  });

  test("lists links in every H2 section", () => {
    const sections = body.split("\n## ").slice(1);
    expect(sections.length).toBeGreaterThan(0);
    for (const section of sections) {
      const items = section.split("\n").filter((line) => line.startsWith("- "));
      expect(items.length).toBeGreaterThan(0);
      for (const item of items) {
        expect(item).toMatch(/^- \[[^\]]+\]\(https:\/\/[^)]+\)/);
      }
    }
  });
});
