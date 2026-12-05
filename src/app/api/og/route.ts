import type { NextRequest } from "next/server";

const TIMEOUT = 5000;
const MAX_BYTES = 512 * 1024;
const PRIVATE_HOST =
  /^(localhost|0\.0\.0\.0|127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|\[?::1\]?$|\[?f[cd][0-9a-f]{2}:|\[?fe80:)/i;

function decode(value: string) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .trim();
}

function meta(html: string, keys: string[]) {
  for (const key of keys) {
    const patterns = [
      new RegExp(
        `<meta[^>]+(?:property|name)=["']${key}["'][^>]*content=["']([^"']*)["']`,
        "i",
      ),
      new RegExp(
        `<meta[^>]+content=["']([^"']*)["'][^>]*(?:property|name)=["']${key}["']`,
        "i",
      ),
    ];
    for (const pattern of patterns) {
      const match = html.match(pattern);
      if (match?.[1]) return decode(match[1]);
    }
  }
  return undefined;
}

async function readHead(response: Response) {
  const reader = response.body?.getReader();
  if (!reader) return "";
  const decoder = new TextDecoder();
  let html = "";
  let bytes = 0;
  while (bytes < MAX_BYTES) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    html += decoder.decode(value, { stream: true });
    if (/<\/head>/i.test(html)) break;
  }
  reader.cancel().catch(() => {});
  return html;
}

export async function GET(request: NextRequest) {
  const raw = request.nextUrl.searchParams.get("url");
  let target: URL;
  try {
    target = new URL(raw ?? "");
  } catch {
    return Response.json({ error: "URL invalide" }, { status: 400 });
  }
  if (
    !["http:", "https:"].includes(target.protocol) ||
    PRIVATE_HOST.test(target.hostname)
  ) {
    return Response.json({ error: "URL non autorisée" }, { status: 400 });
  }

  try {
    const response = await fetch(target, {
      redirect: "follow",
      signal: AbortSignal.timeout(TIMEOUT),
      headers: {
        "user-agent": "Mozilla/5.0 (compatible; AvenoirLinkPreview/1.0)",
        accept: "text/html,application/xhtml+xml",
      },
    });
    const finalUrl = new URL(response.url || target.href);
    if (
      !response.ok ||
      PRIVATE_HOST.test(finalUrl.hostname) ||
      !(response.headers.get("content-type") ?? "").includes("html")
    ) {
      return Response.json({ error: "Aperçu indisponible" }, { status: 422 });
    }

    const html = await readHead(response);
    const title =
      meta(html, ["og:title", "twitter:title"]) ??
      decode(html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1] ?? "");
    const image = meta(html, ["og:image", "og:image:url", "twitter:image"]);
    let imageUrl: string | undefined;
    try {
      imageUrl = image ? new URL(image, finalUrl).href : undefined;
    } catch {
      imageUrl = undefined;
    }

    if (!title) {
      return Response.json({ error: "Aperçu indisponible" }, { status: 422 });
    }

    return Response.json(
      {
        url: finalUrl.href,
        siteName:
          meta(html, ["og:site_name", "application-name"]) ??
          finalUrl.hostname.replace(/^www\./, ""),
        title,
        description: meta(html, [
          "og:description",
          "twitter:description",
          "description",
        ]),
        image: imageUrl?.startsWith("http") ? imageUrl : undefined,
      },
      { headers: { "cache-control": "public, max-age=86400" } },
    );
  } catch {
    return Response.json({ error: "Aperçu indisponible" }, { status: 422 });
  }
}
