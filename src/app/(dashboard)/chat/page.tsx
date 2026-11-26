import type { Metadata } from "next";
import { ChatView } from "@/features/chat/components/chat-view";
import { TeamOnly } from "@/features/workspaces/components/team-only";

export const metadata: Metadata = { title: "Messages" };

export const instant = false;

export default function Page() {
  return (
    <TeamOnly>
      <ChatView />
    </TeamOnly>
  );
}
