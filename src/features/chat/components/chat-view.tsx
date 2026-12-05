"use client";

import { PencilEdit02Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useState } from "react";
import { EmptyState } from "@/components/empty-state";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { ConversationListSkeleton } from "@/features/chat/components/chat-skeleton";
import { ConversationDetails } from "@/features/chat/components/conversation-details";
import { ConversationList } from "@/features/chat/components/conversation-list";
import { MessageThread } from "@/features/chat/components/message-thread";
import { NewConversationDialog } from "@/features/chat/components/new-conversation-dialog";
import { useConversationsQuery } from "@/features/chat/hooks/use-chat-queries";
import { totalUnread } from "@/features/chat/lib/chat";
import { useMediaQuery } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";
import {
  selectActiveWorkspace,
  selectConversations,
  useAppActions,
  useAppStore,
} from "@/store/app-store";

export function ChatView() {
  const { focusConversation } = useAppActions();
  const conversations = useAppStore(selectConversations);
  const activeWorkspace = useAppStore(selectActiveWorkspace);
  const chatFocusId = useAppStore((s) => s.chatFocusId);
  const conversationsQuery = useConversationsQuery(activeWorkspace.id);
  const loading =
    conversationsQuery.isPending ||
    (conversations.length === 0 &&
      (conversationsQuery.data?.conversations.length ?? 0) > 0);
  const isWide = useMediaQuery("(min-width: 1280px)");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [paneOpen, setPaneOpen] = useState(true);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [creating, setCreating] = useState(false);

  const active = conversations.find((c) => c.id === activeId) ?? null;
  const hasConversations = conversations.length > 0;
  const unread = totalUnread(conversations);
  const detailsOpen = isWide ? paneOpen : sheetOpen;
  const showDetailsPane = Boolean(active && paneOpen && isWide);

  function selectConversation(id: string | null) {
    setActiveId(id);
    setPaneOpen(true);
    setSheetOpen(false);
  }

  useEffect(() => {
    if (!chatFocusId) return;
    if (conversations.some((c) => c.id === chatFocusId)) {
      setActiveId(chatFocusId);
      setPaneOpen(true);
      setSheetOpen(false);
    }
    focusConversation(null);
  }, [chatFocusId, conversations, focusConversation]);

  function toggleDetails() {
    if (isWide) setPaneOpen((open) => !open);
    else setSheetOpen((open) => !open);
  }

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title="Messages"
        description={`${activeWorkspace.name} · ${
          unread === 0
            ? "tout est lu"
            : `${unread} non lu${unread > 1 ? "s" : ""}`
        }`}
        actions={
          <Button onClick={() => setCreating(true)}>
            <HugeiconsIcon icon={PencilEdit02Icon} />
            <span className="hidden sm:inline">Nouvelle discussion</span>
          </Button>
        }
      />

      <div className="flex min-h-0 flex-1 gap-3 p-2 md:p-4">
        {(hasConversations || loading) && (
          <aside
            className={cn(
              "min-h-0 w-full flex-col overflow-hidden surface-card md:flex md:w-80 md:shrink-0",
              active ? "hidden" : "flex",
            )}
          >
            {loading ? (
              <ConversationListSkeleton />
            ) : (
              <ConversationList
                activeId={activeId}
                onSelect={selectConversation}
                onNew={() => setCreating(true)}
              />
            )}
          </aside>
        )}

        <main
          className={cn(
            "min-h-0 min-w-0 flex-1 flex-col overflow-hidden surface-card",
            active || !hasConversations ? "flex" : "hidden md:flex",
          )}
        >
          {loading ? (
            <div className="flex-1 bg-muted/30" />
          ) : active ? (
            <MessageThread
              key={active.id}
              conversation={active}
              detailsOpen={detailsOpen}
              onBack={() => selectConversation(null)}
              onToggleDetails={toggleDetails}
            />
          ) : (
            <EmptyState
              illustration="nothing"
              className="flex-1 bg-muted/30"
              title={
                hasConversations
                  ? `Messages de ${activeWorkspace.name}`
                  : "Aucune discussion"
              }
              description={
                hasConversations
                  ? "Sélectionnez une conversation dans la liste pour lire et répondre aux messages, ou démarrez une nouvelle discussion avec un membre de l’espace."
                  : `Démarrez votre première discussion avec un membre de ${activeWorkspace.name}.`
              }
              action={
                <Button onClick={() => setCreating(true)}>
                  Nouvelle discussion
                </Button>
              }
            />
          )}
        </main>

        {showDetailsPane && active && (
          <aside className="flex min-h-0 w-80 shrink-0 flex-col overflow-hidden surface-card">
            <ConversationDetails
              conversation={active}
              onClose={() => setPaneOpen(false)}
            />
          </aside>
        )}
      </div>

      <Sheet
        open={Boolean(active && sheetOpen && !isWide)}
        onOpenChange={setSheetOpen}
      >
        <SheetContent
          side="right"
          showCloseButton={false}
          className="w-full gap-0 p-0 sm:max-w-sm"
        >
          <SheetTitle className="sr-only">
            Détails de la conversation
          </SheetTitle>
          {active && (
            <ConversationDetails
              conversation={active}
              onClose={() => setSheetOpen(false)}
            />
          )}
        </SheetContent>
      </Sheet>

      <NewConversationDialog
        open={creating}
        onOpenChange={setCreating}
        onCreated={selectConversation}
      />
    </div>
  );
}
