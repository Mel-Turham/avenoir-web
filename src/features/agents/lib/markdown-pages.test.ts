import { describe, expect, test } from "bun:test";
import {
  homeMarkdown,
  notFoundMarkdown,
} from "@/features/agents/lib/markdown-pages";
import {
  LANDING_HERO,
  LANDING_SECTIONS,
} from "@/features/landing/lib/landing-content";

const headingLevels = (markdown: string) =>
  markdown
    .split("\n")
    .filter((line) => /^#{1,6} /.test(line))
    .map((line) => line.indexOf(" "));

describe("homeMarkdown", () => {
  const markdown = homeMarkdown();

  test("starts with a single H1 naming the product", () => {
    expect(markdown.startsWith("# Avenoir")).toBe(true);
    expect(headingLevels(markdown).filter((level) => level === 1)).toHaveLength(
      1,
    );
  });

  test("never skips a heading level", () => {
    const levels = headingLevels(markdown);
    for (let index = 1; index < levels.length; index++) {
      expect(levels[index]).toBeLessThanOrEqual(levels[index - 1] + 1);
    }
  });

  test("mirrors the landing page content", () => {
    expect(markdown).toContain(LANDING_HERO.description);
    for (const section of LANDING_SECTIONS) {
      expect(markdown).toContain(`## ${section.title.join(" ")}`);
      for (const feature of section.features) {
        expect(markdown).toContain(feature.description);
      }
    }
    expect(markdown).toContain("**Google Calendar** (disponible)");
    expect(markdown).toContain("**Microsoft Outlook** (disponible)");
  });

  test("links to the machine-readable entry points", () => {
    expect(markdown).toContain("https://avenoir.melturham.me/llms.txt");
    expect(markdown).toContain("https://avenoir.melturham.me/sitemap.xml");
  });
});

describe("notFoundMarkdown", () => {
  const markdown = notFoundMarkdown("/missing-page");

  test("explains the error with the requested path", () => {
    expect(markdown.startsWith("# Page introuvable")).toBe(true);
    expect(markdown).toContain("`/missing-page`");
    expect(markdown.length).toBeGreaterThan(20);
  });

  test("links to llms.txt and the sitemap", () => {
    expect(markdown).toContain("(https://avenoir.melturham.me/llms.txt)");
    expect(markdown).toContain("(https://avenoir.melturham.me/sitemap.xml)");
  });
});
