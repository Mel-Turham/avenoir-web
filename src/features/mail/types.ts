export type MailAddress = { name: string | null; email: string };

export type MailImportance = "low" | "normal" | "high";

export type MailSummary = {
  id: string;
  conversationId: string | null;
  folderId: string | null;
  subject: string;
  preview: string;
  from: MailAddress | null;
  senderLogo: string | null;
  to: MailAddress[];
  receivedAt: string | null;
  sentAt: string | null;
  isRead: boolean;
  isDraft: boolean;
  hasAttachments: boolean;
  flagged: boolean;
  importance: MailImportance;
  webLink: string | null;
};

export type MailAttachment = {
  id: string;
  name: string;
  contentType: string;
  size: number;
  isInline: boolean;
  kind: "file" | "item" | "reference";
};

export type MailMessage = MailSummary & {
  cc: MailAddress[];
  bcc: MailAddress[];
  replyTo: MailAddress[];
  body: { html: string; remoteImagesBlocked: boolean };
  attachments: MailAttachment[];
};

export type ListedMail = MailSummary & { accountId: string };

export type MessagePage = {
  messages: MailSummary[];
  nextCursor: string | null;
};

export type UnifiedInboxPage = {
  messages: ListedMail[];
  nextCursor: string | null;
  errors: { accountId: string; message: string }[];
};

export type MessageListQuery = {
  folder?: string;
  search?: string;
  unread?: boolean;
  limit?: number;
  cursor?: string;
};

export type UpdateMessageInput = {
  isRead?: boolean;
  flagged?: boolean;
  folderId?: string;
};

export type MailFolderRole =
  | "inbox"
  | "drafts"
  | "sent"
  | "deleted"
  | "junk"
  | "archive";

export type MailFolder = {
  id: string;
  name: string;
  role: MailFolderRole | null;
  parentId: string | null;
  childCount: number;
  unreadCount: number;
  totalCount: number;
};

export type MailFilter = "all" | "unread";

export type ComposeMode = "new" | "reply" | "replyAll" | "forward";

export type ComposeDraft = {
  accountId: string;
  mode: ComposeMode;
  source?: StoredMail;
  to: MailAddress[];
  cc: MailAddress[];
  subject: string;
  body: string;
  files?: File[];
};

export type MailProviderName = "outlook" | "gmail" | "imap";

export type MailAccountStatus = "active" | "error" | "revoked";

export type MailRealtimeMode = "webhook" | "polling" | "idle";

export type MailBrandKey =
  | "gmail"
  | "google_workspace"
  | "outlook"
  | "microsoft365"
  | "yahoo"
  | "icloud"
  | "aol"
  | "orange"
  | "free"
  | "sfr"
  | "laposte"
  | "gmx"
  | "ovh"
  | "ionos"
  | "zoho"
  | "fastmail"
  | "other";

export type MailBrand = {
  key: MailBrandKey;
  name: string;
  appPasswordUrl: string | null;
};

export type MailAccountSettings = {
  username: string;
  imap: ServerSettings;
  smtp: ServerSettings;
};

export type MailAccount = {
  id: string;
  provider: MailProviderName;
  email: string;
  displayName: string | null;
  status: MailAccountStatus;
  lastError: string | null;
  realtime: MailRealtimeMode;
  brand: MailBrand;
  settings: MailAccountSettings | null;
  connectedAt: string;
};

export type MailProvidersAvailability = Record<
  MailProviderName,
  { available: boolean }
>;

export type MailAccountsPayload = {
  accounts: MailAccount[];
  maxAccounts: number;
  providers: MailProvidersAvailability;
};

export type StoredMail = MailMessage & { accountId: string };

export type MailSecurity = "tls" | "starttls";

export type ServerSettings = {
  host: string;
  port: number;
  security: MailSecurity;
};

export type MailDiscoverySource =
  | "known"
  | "autoconfig"
  | "ispdb"
  | "srv"
  | "guess";

export type OAuthDiscovery = {
  method: "oauth";
  provider: "outlook" | "gmail";
  connectPath: string;
  available: boolean;
  email: string;
  providerName: string;
  brand: MailBrandKey;
};

export type PasswordDiscovery = {
  method: "password";
  provider: "imap";
  available: boolean;
  email: string;
  providerName: string | null;
  brand: MailBrandKey;
  username: string;
  imap: ServerSettings;
  smtp: ServerSettings;
  source: MailDiscoverySource;
  verified: boolean;
  appPassword: { url: string } | null;
};

export type MailDiscovery = OAuthDiscovery | PasswordDiscovery;

export type CreateMailAccountInput = {
  email: string;
  displayName?: string;
  username?: string;
  password: string;
  imap: ServerSettings;
  smtp: ServerSettings;
};

export type UpdateMailAccountInput = {
  displayName?: string | null;
  username?: string;
  password?: string;
  imap?: ServerSettings;
  smtp?: ServerSettings;
};
