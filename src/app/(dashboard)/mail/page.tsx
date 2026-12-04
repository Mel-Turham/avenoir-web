import type { Metadata } from "next";
import { MailView } from "@/features/mail/components/mail-view";
import { PersonalOnly } from "@/features/workspaces/components/personal-only";

export const metadata: Metadata = { title: "E-mails" };

export const instant = false;

export default function Page() {
  return (
    <PersonalOnly>
      <MailView />
    </PersonalOnly>
  );
}
