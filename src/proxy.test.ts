import { describe, expect, test } from "bun:test";
import { NextRequest } from "next/server";
import { proxy } from "@/proxy";

const request = (
  path: string,
  headers: Record<string, string> = {},
  method = "GET",
) =>
  new NextRequest(new URL(path, "https://avenoir.melturham.me"), {
    headers,
    method,
  });

const MARKDOWN = { accept: "text/markdown" };
const BROWSER = {
  accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
};

describe("proxy Markdown negotiation", () => {
  test("serves the homepage as Markdown", async () => {
    const response = proxy(request("/", MARKDOWN));
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe(
      "text/markdown; charset=utf-8",
    );
    expect(response.headers.get("vary")).toBe("Accept");
    expect(response.headers.get("link")).toBe(
      '<https://avenoir.melturham.me/>; rel="canonical"',
    );
    expect((await response.text()).startsWith("# Avenoir")).toBe(true);
  });

  test("returns a Markdown 404 for unknown paths", async () => {
    const response = proxy(request("/missing-page", MARKDOWN));
    expect(response.status).toBe(404);
    expect(response.headers.get("content-type")).toBe(
      "text/markdown; charset=utf-8",
    );
    expect(await response.text()).toContain("llms.txt");
  });

  test("lets browsers through to the HTML page", () => {
    const response = proxy(request("/", BROWSER));
    expect(response.headers.get("x-middleware-next")).toBe("1");
    expect(response.headers.get("content-type")).toBeNull();
  });

  test("leaves known pages and non-read methods to the app", () => {
    expect(
      proxy(request("/privacy", MARKDOWN)).headers.get("x-middleware-next"),
    ).toBe("1");
    expect(
      proxy(request("/", MARKDOWN, "POST")).headers.get("x-middleware-next"),
    ).toBe("1");
  });

  test("keeps protecting app routes for Markdown requests", () => {
    const response = proxy(request("/dashboard", MARKDOWN));
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      "https://avenoir.melturham.me/login?redirect=%2Fdashboard",
    );
  });
});
