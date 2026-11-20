import type { Metadata } from "next";
import { Suspense } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { InvitationAccept } from "@/features/team/components/invitation-accept";

export const metadata: Metadata = { title: "Invitation" };

export default function InvitationPage({
  searchParams,
}: PageProps<"/invitations/accept">) {
  return (
    <Suspense
      fallback={<Skeleton className="h-80 w-full max-w-sm rounded-3xl" />}
    >
      <InvitationContent searchParams={searchParams} />
    </Suspense>
  );
}

async function InvitationContent({
  searchParams,
}: Pick<PageProps<"/invitations/accept">, "searchParams">) {
  const { token } = await searchParams;
  return <InvitationAccept token={typeof token === "string" ? token : ""} />;
}
