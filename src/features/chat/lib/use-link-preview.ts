"use client";

import { useEffect, useState } from "react";
import type { LinkPreview } from "@/features/chat/types";

export type LinkPreviewState =
  | { status: "idle" }
  | { status: "loading"; url: string }
  | { status: "ready"; url: string; preview: LinkPreview }
  | { status: "error"; url: string };

const cache = new Map<string, LinkPreview | null>();
const inflight = new Map<string, Promise<LinkPreview | null>>();

export function fetchLinkPreview(url: string) {
  if (cache.has(url)) return Promise.resolve(cache.get(url) ?? null);
  const running = inflight.get(url);
  if (running) return running;
  const request = fetch(`/api/og?url=${encodeURIComponent(url)}`)
    .then(async (response) => {
      if (response.ok) {
        const preview = (await response.json()) as LinkPreview;
        cache.set(url, preview);
        return preview;
      }
      if (response.status === 400 || response.status === 422) {
        cache.set(url, null);
      }
      return null;
    })
    .catch(() => null)
    .finally(() => inflight.delete(url));
  inflight.set(url, request);
  return request;
}

export function useLinkPreview(url: string | null | undefined, delay = 300) {
  const [state, setState] = useState<LinkPreviewState>({ status: "idle" });

  useEffect(() => {
    if (!url) {
      setState({ status: "idle" });
      return;
    }
    const cached = cache.get(url);
    if (cached !== undefined) {
      setState(
        cached
          ? { status: "ready", url, preview: cached }
          : { status: "error", url },
      );
      return;
    }
    let active = true;
    setState({ status: "loading", url });
    const timer = window.setTimeout(() => {
      fetchLinkPreview(url).then((preview) => {
        if (!active) return;
        setState(
          preview
            ? { status: "ready", url, preview }
            : { status: "error", url },
        );
      });
    }, delay);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [url, delay]);

  return state;
}
