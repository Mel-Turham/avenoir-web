"use client";

import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";

const documentFor = (html: string, dark: boolean) => `<!doctype html>
<html><head><meta charset="utf-8"><base target="_blank">
<style>
:root{color-scheme:${dark ? "dark" : "light"}}
html,body{margin:0;padding:0;background:transparent}
body{font:15px/1.6 -apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI",Roboto,sans-serif;color:${dark ? "#f5f5f7" : "#1d1d1f"};overflow-wrap:anywhere;letter-spacing:-0.01em}
p{margin:0 0 1em}
a{color:${dark ? "#0a84ff" : "#007aff"}}
img{max-width:100%;height:auto;border-radius:6px}
table{max-width:100%}
blockquote{margin:0;padding-left:12px;border-left:2px solid ${dark ? "#3a3a3c" : "#d1d1d6"};color:${dark ? "#98989d" : "#6e6e73"}}
</style></head><body>${html}</body></html>`;

export function MailBody({ html, title }: { html: string; title: string }) {
  const { resolvedTheme } = useTheme();
  const frame = useRef<HTMLIFrameElement>(null);
  const [height, setHeight] = useState(120);
  const srcDoc = documentFor(html, resolvedTheme === "dark");

  useEffect(() => {
    const node = frame.current;
    if (!node) return;
    let observer: ResizeObserver | undefined;
    const measure = () => {
      const doc = node.contentDocument;
      if (!doc?.body) return;
      setHeight(doc.documentElement.scrollHeight);
      observer?.disconnect();
      observer = new ResizeObserver(() =>
        setHeight(doc.documentElement.scrollHeight),
      );
      observer.observe(doc.body);
    };
    node.addEventListener("load", measure);
    measure();
    return () => {
      node.removeEventListener("load", measure);
      observer?.disconnect();
    };
  }, []);

  return (
    <iframe
      ref={frame}
      title={title}
      srcDoc={srcDoc}
      sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox"
      style={{ height }}
      className="block w-full border-0 bg-transparent"
    />
  );
}
