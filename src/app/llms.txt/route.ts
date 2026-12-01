import { llmsTxt } from "@/features/agents/lib/llms-txt";

export function GET() {
  return new Response(llmsTxt(), {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
