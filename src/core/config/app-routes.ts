export const APP_ROUTES = {
  home: "/",
  dashboard: "/dashboard",
  tasks: "/tasks",
  calendar: "/calendar",
  categories: "/categories",
  chat: "/chat",
  mail: "/mail",
  team: "/team",
  settings: "/settings",
  invitationAccept: "/invitations/accept",
  privacy: "/privacy",
  privacyEn: "/privacy/en",
  terms: "/terms",
  auth: {
    login: "/login",
    signup: "/signup",
    forgotPassword: "/forgot-password",
    forgotPasswordSent: "/forgot-password/sent",
    verifyOtp: "/verify-otp",
    resetPassword: "/reset-password",
    resetPasswordSuccess: "/reset-password/success",
    verifyEmail: "/verify-email",
    googleCallback: "/auth/callback",
  },
} as const;

export const SETTINGS_SECTIONS = [
  "profile",
  "security",
  "workspace",
  "appearance",
  "calendar",
  "region",
  "notifications",
  "integrations",
] as const;

export type SettingsSection = (typeof SETTINGS_SECTIONS)[number];

export const DEFAULT_SETTINGS_SECTION: SettingsSection = "profile";

export const isSettingsSection = (value: string): value is SettingsSection =>
  (SETTINGS_SECTIONS as readonly string[]).includes(value);

export const settingsRoute = (section: SettingsSection) =>
  `${APP_ROUTES.settings}/${section}` as const;

export const PROTECTED_ROUTES = [
  APP_ROUTES.dashboard,
  APP_ROUTES.tasks,
  APP_ROUTES.calendar,
  APP_ROUTES.categories,
  APP_ROUTES.chat,
  APP_ROUTES.mail,
  APP_ROUTES.team,
  APP_ROUTES.settings,
] as const;

export const GUEST_ROUTES = [
  APP_ROUTES.auth.login,
  APP_ROUTES.auth.signup,
  APP_ROUTES.auth.forgotPassword,
  APP_ROUTES.auth.verifyOtp,
  APP_ROUTES.auth.resetPassword,
] as const;

export const REDIRECT_PARAM = "redirect";

export const matchesRoute = (pathname: string, routes: readonly string[]) =>
  routes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );

export const isProtectedRoute = (pathname: string) =>
  matchesRoute(pathname, PROTECTED_ROUTES);

const PUBLIC_PAGES: readonly string[] = [
  APP_ROUTES.home,
  APP_ROUTES.privacy,
  APP_ROUTES.privacyEn,
  APP_ROUTES.terms,
  APP_ROUTES.invitationAccept,
  ...Object.values(APP_ROUTES.auth),
];

export const isKnownRoute = (pathname: string) => {
  const path =
    pathname.length > 1 && pathname.endsWith("/")
      ? pathname.slice(0, -1)
      : pathname;
  return PUBLIC_PAGES.includes(path) || isProtectedRoute(path);
};

export const isGuestRoute = (pathname: string) =>
  pathname !== APP_ROUTES.auth.resetPasswordSuccess &&
  matchesRoute(pathname, GUEST_ROUTES);

const REDIRECTABLE_ROUTES = [APP_ROUTES.invitationAccept];

export const safeRedirect = (target: string | null | undefined) => {
  if (!target?.startsWith("/") || target.startsWith("//")) {
    return APP_ROUTES.dashboard;
  }
  if (target.startsWith("/\\")) return APP_ROUTES.dashboard;
  const path = target.split(/[?#]/)[0] ?? "";
  return isProtectedRoute(path) || matchesRoute(path, REDIRECTABLE_ROUTES)
    ? target
    : APP_ROUTES.dashboard;
};

export const withQuery = (
  path: string,
  query: Record<string, string | undefined>,
) => {
  const search = new URLSearchParams(
    Object.entries(query).filter((entry): entry is [string, string] =>
      Boolean(entry[1]),
    ),
  ).toString();
  return search ? `${path}?${search}` : path;
};
