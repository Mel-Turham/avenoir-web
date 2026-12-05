import { PageHeaderSkeleton } from "@/components/layout/page-header-skeleton";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const FOLDERS = [
  { id: "inbox" },
  { id: "drafts" },
  { id: "sent" },
  { id: "archive" },
  { id: "junk" },
  { id: "deleted" },
];

const CUSTOM_FOLDERS = [{ id: "clients" }, { id: "invoices" }];

const MAILS = [
  { id: "m1", sender: "w-24", subject: "w-44", unread: true },
  { id: "m2", sender: "w-16", subject: "w-52", unread: true },
  { id: "m3", sender: "w-28", subject: "w-36", unread: false },
  { id: "m4", sender: "w-20", subject: "w-48", unread: false },
  { id: "m5", sender: "w-32", subject: "w-40", unread: false },
  { id: "m6", sender: "w-24", subject: "w-44", unread: false },
];

export function MailSkeleton() {
  return (
    <>
      <PageHeaderSkeleton />
      <div className="flex min-h-0 flex-1 gap-3 p-2 md:p-4">
        <MailFoldersSkeleton />
        <div className="flex min-h-0 w-full flex-col overflow-hidden surface-card md:w-80 md:shrink-0 xl:w-96">
          <MailListSkeleton />
        </div>
        <div className="hidden min-h-0 flex-1 overflow-hidden surface-card md:flex">
          <div className="flex-1 bg-muted/30" />
        </div>
      </div>
    </>
  );
}

export function MailFoldersSkeleton() {
  return (
    <div className="hidden w-10 shrink-0 flex-col items-center gap-4 lg:flex">
      <Skeleton className="size-7 rounded-xl" />
      <div className="flex flex-col items-center gap-0.5">
        {FOLDERS.map((folder) => (
          <div
            key={folder.id}
            className="flex size-9 items-center justify-center"
          >
            <Skeleton className="size-4 rounded-md" />
          </div>
        ))}
      </div>
      <div className="flex flex-col items-center gap-0.5">
        <span className="mb-1 h-px w-5 bg-border" />
        {CUSTOM_FOLDERS.map((folder) => (
          <div
            key={folder.id}
            className="flex size-9 items-center justify-center"
          >
            <Skeleton className="size-4 rounded-md" />
          </div>
        ))}
      </div>
      <div className="mt-auto flex size-10 items-center justify-center">
        <Skeleton className="size-5 rounded-md" />
      </div>
    </div>
  );
}

export function MailListSkeleton() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-label="Chargement des e-mails"
      className="flex min-h-0 flex-1 flex-col"
    >
      <div className="flex flex-col gap-3 p-3">
        <div className="flex h-9 items-center gap-2 pl-1">
          <Skeleton className="h-4.5 w-36 rounded-md" />
          <Skeleton className="ml-auto size-7 rounded-xl" />
        </div>
        <Skeleton className="h-9 w-full rounded-2xl" />
        <Skeleton className="h-9 w-full rounded-2xl" />
      </div>
      <div className="min-h-0 flex-1 overflow-hidden px-2 pb-2">
        <MailListItemsSkeleton />
      </div>
    </div>
  );
}

export function MailListItemsSkeleton() {
  return (
    <ul aria-busy="true" className="flex flex-col gap-0.5">
      {MAILS.map((mail) => (
        <li
          key={mail.id}
          className="relative flex items-start gap-3 py-3 pr-3 pl-6"
        >
          {mail.unread && (
            <Skeleton className="absolute top-5.5 left-2.5 size-2 rounded-full" />
          )}
          <Skeleton className="size-8 shrink-0 rounded-full" />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <div className="flex items-center gap-2">
              <Skeleton className={cn("h-3.5 rounded-md", mail.sender)} />
              <Skeleton className="ml-auto h-3 w-9 rounded-md" />
            </div>
            <Skeleton
              className={cn("h-3 max-w-full rounded-md", mail.subject)}
            />
            <div className="flex flex-col gap-1.5">
              <Skeleton className="h-2.5 w-full rounded-md" />
              <Skeleton className="h-2.5 w-3/4 rounded-md" />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
