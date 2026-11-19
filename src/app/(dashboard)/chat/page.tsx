import type { Metadata } from "next";
import { ChatView } from "@/features/chat/components/chat-view";

export const metadata: Metadata = { title: "Messages" };

export const instant = false;

export default function Page() {
  return <ChatView />;
}
