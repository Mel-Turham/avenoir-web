"use client";

import { type InfiniteData, useQuery } from "@tanstack/react-query";
import { flattenPages } from "@/core/query/infinite-list";
import { queryKeys } from "@/core/query/query-keys";
import { useAllPages } from "@/core/query/use-all-pages";
import { receivedInvitationsApi, teamApi } from "@/features/team/api/team.api";

export type InvitationPage = Awaited<ReturnType<typeof teamApi.invitations>>;
type ReceivedPage = Awaited<ReturnType<typeof receivedInvitationsApi.list>>;

const flattenInvitations = (data: InfiniteData<InvitationPage>) =>
  flattenPages(data, "invitations");

const pendingReceived = (data: InfiniteData<ReceivedPage>) =>
  flattenPages(data, "invitations").filter((i) => i.status === "pending");

export function useInvitationsQuery(workspaceId: string, enabled: boolean) {
  return useAllPages({
    queryKey: queryKeys.workspaces.invitations(workspaceId),
    fetchPage: (page, signal) => teamApi.invitations(workspaceId, page, signal),
    select: flattenInvitations,
    enabled,
  });
}

export function useReceivedInvitations() {
  return useAllPages({
    queryKey: queryKeys.invitations.received(),
    fetchPage: (page, signal) => receivedInvitationsApi.list(page, signal),
    select: pendingReceived,
    staleTime: 60_000,
  });
}

export function useInvitationPreview(token: string) {
  return useQuery({
    queryKey: queryKeys.invitations.link(token),
    queryFn: ({ signal }) => receivedInvitationsApi.preview(token, signal),
    enabled: Boolean(token),
    retry: false,
  });
}
