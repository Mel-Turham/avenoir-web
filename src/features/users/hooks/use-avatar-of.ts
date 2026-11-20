"use client";

import { useCallback } from "react";
import { useCurrentUser } from "@/features/users/hooks/use-me";

export function useAvatarOf() {
  const me = useCurrentUser();
  const myId = me?.id;
  const myAvatar = me?.userAvatar ?? null;
  return useCallback(
    (person: { id: string; userAvatar?: string | null }) =>
      person.id === myId ? myAvatar : (person.userAvatar ?? null),
    [myId, myAvatar],
  );
}
