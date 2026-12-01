const MARKDOWN = "text/markdown";
const HTML = "text/html";

type MediaRange = { type: string; quality: number };

const parseAccept = (accept: string): MediaRange[] =>
  accept
    .split(",")
    .map((part) => {
      const [type = "", ...params] = part.trim().toLowerCase().split(";");
      const q = params
        .map((param) => param.trim())
        .find((param) => param.startsWith("q="));
      const quality = q ? Number.parseFloat(q.slice(2)) : 1;
      return {
        type: type.trim(),
        quality: Number.isFinite(quality) ? quality : 0,
      };
    })
    .filter((range) => range.type.length > 0);

const qualityOf = (ranges: MediaRange[], type: string) =>
  ranges.find((range) => range.type === type)?.quality ?? 0;

export const prefersMarkdown = (accept: string | null) => {
  if (!accept) return false;
  const ranges = parseAccept(accept);
  const markdown = qualityOf(ranges, MARKDOWN);
  return markdown > 0 && markdown >= qualityOf(ranges, HTML);
};

export const MARKDOWN_CONTENT_TYPE = `${MARKDOWN}; charset=utf-8`;
