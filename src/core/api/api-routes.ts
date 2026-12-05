export const API_ROUTES = {
  auth: {
    signUp: "/auth/signup",
    signIn: "/auth/signin",
    signOut: "/auth/signout",
    refreshToken: "/auth/refresh-token",
    verifyEmail: "/auth/verify-email",
    resendVerificationEmail: "/auth/resend-verification-email",
    requestResetPassword: "/auth/request-reset-password",
    verifyResetCode: "/auth/verify-reset-code",
    resetPassword: "/auth/reset-password",
    google: "/auth/google",
  },
  users: {
    me: "/users/me",
    avatar: "/users/me/avatar",
    settings: "/users/me/settings",
    password: "/users/me/password",
    sessions: "/users/me/sessions",
    session: "/users/me/sessions/:sessionId",
  },
  timezones: {
    list: "/timezones",
  },
  workspaces: {
    list: "/workspaces",
    detail: "/workspaces/:workspaceId",
    image: "/workspaces/:workspaceId/image",
    members: "/workspaces/:workspaceId/members",
    member: "/workspaces/:workspaceId/members/:memberId",
    invitations: "/workspaces/:workspaceId/invitations",
    invitation: "/workspaces/:workspaceId/invitations/:invitationId",
    resendInvitation:
      "/workspaces/:workspaceId/invitations/:invitationId/resend",
  },
  integrations: {
    status: "/integrations",
    googleConnect: "/integrations/google/connect",
    googleCalendars: "/integrations/google/calendars",
    googleSync: "/integrations/google/sync",
    google: "/integrations/google",
    outlookCalendarConnect: "/integrations/outlook/calendar/connect",
    outlookCalendars: "/integrations/outlook/calendar/calendars",
    outlookSync: "/integrations/outlook/calendar/sync",
    outlookCalendar: "/integrations/outlook/calendar",
    outlookMailConnect: "/integrations/outlook/connect",
    gmailConnect: "/integrations/google/mail/connect",
  },
  mail: {
    discover: "/users/me/mail/discover",
    accounts: "/users/me/mail/accounts",
    account: "/users/me/mail/accounts/:accountId",
    inbox: "/users/me/mail/inbox",
    folders: "/users/me/mail/accounts/:accountId/folders",
    messages: "/users/me/mail/accounts/:accountId/messages",
    message: "/users/me/mail/accounts/:accountId/messages/:messageId",
    thread: "/users/me/mail/accounts/:accountId/messages/:messageId/thread",
    attachment:
      "/users/me/mail/accounts/:accountId/messages/:messageId/attachments/:attachmentId",
  },
  stats: {
    dashboard: "/workspaces/:workspaceId/dashboard",
    team: "/workspaces/:workspaceId/team-stats",
    categories: "/workspaces/:workspaceId/category-stats",
  },
  events: {
    list: "/workspaces/:workspaceId/events",
    detail: "/workspaces/:workspaceId/events/:eventId",
  },
  chat: {
    conversations: "/workspaces/:workspaceId/conversations",
    conversation: "/workspaces/:workspaceId/conversations/:conversationId",
    pin: "/workspaces/:workspaceId/conversations/:conversationId/pin",
    read: "/workspaces/:workspaceId/conversations/:conversationId/read",
    messages: "/workspaces/:workspaceId/conversations/:conversationId/messages",
    message:
      "/workspaces/:workspaceId/conversations/:conversationId/messages/:messageId",
    attachments:
      "/workspaces/:workspaceId/conversations/:conversationId/attachments",
    image: "/workspaces/:workspaceId/conversations/:conversationId/image",
    members: "/workspaces/:workspaceId/conversations/:conversationId/members",
    member:
      "/workspaces/:workspaceId/conversations/:conversationId/members/:memberId",
  },
  notifications: {
    list: "/users/me/notifications",
    detail: "/users/me/notifications/:notificationId",
    readAll: "/users/me/notifications/read-all",
  },
  receivedInvitations: {
    list: "/users/me/invitations",
    accept: "/users/me/invitations/:invitationId/accept",
    decline: "/users/me/invitations/:invitationId/decline",
  },
  invitationLinks: {
    preview: "/invitations/:token",
    accept: "/invitations/:token/accept",
    decline: "/invitations/:token/decline",
  },
  categories: {
    list: "/workspaces/:workspaceId/categories",
    detail: "/workspaces/:workspaceId/categories/:categoryId",
  },
  taskColumns: {
    list: "/workspaces/:workspaceId/task-columns",
    detail: "/workspaces/:workspaceId/task-columns/:columnId",
    move: "/workspaces/:workspaceId/task-columns/:columnId/move",
    sort: "/workspaces/:workspaceId/task-columns/:columnId/sort",
  },
  tasks: {
    list: "/workspaces/:workspaceId/tasks",
    detail: "/workspaces/:workspaceId/tasks/:taskId",
    move: "/workspaces/:workspaceId/tasks/:taskId/move",
  },
} as const;

type Leaves<T> = T extends string
  ? T
  : { [K in keyof T]: Leaves<T[K]> }[keyof T];

export type ApiRoute = Leaves<typeof API_ROUTES>;
