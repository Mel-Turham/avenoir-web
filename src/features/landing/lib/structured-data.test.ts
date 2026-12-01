import { describe, expect, test } from "bun:test";
import { homeMarkdown } from "@/features/agents/lib/markdown-pages";
import { landingStructuredData } from "@/features/landing/lib/structured-data";

const node = (type: string) => {
  const found = landingStructuredData["@graph"].find(
    (item) => item["@type"] === type,
  );
  if (!found) throw new Error(`${type} node missing`);
  return found as Record<string, unknown>;
};

describe("landingStructuredData", () => {
  test("gives the organization a contact point", () => {
    const contact = node("Organization").contactPoint as Record<
      string,
      unknown
    >;
    expect(contact["@type"]).toBe("ContactPoint");
    expect(contact.contactType).toBe("customer support");
    expect(String(contact.email)).toContain("@");
  });

  test("declares product keywords that appear on the page", () => {
    const keywords = String(node("SoftwareApplication").keywords).split(", ");
    const page = homeMarkdown().toLowerCase();
    expect(keywords.length).toBeGreaterThan(0);
    for (const keyword of keywords) {
      expect(page).toContain(keyword.toLowerCase());
    }
  });

  test("serialises to valid JSON", () => {
    expect(() =>
      JSON.parse(JSON.stringify(landingStructuredData)),
    ).not.toThrow();
  });
});
