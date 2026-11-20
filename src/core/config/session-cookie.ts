export const SESSION_COOKIE = {
  name: "avenoir_session",
  maxAge: 60 * 60 * 24 * 30,
} as const;

const store = () =>
  typeof window === "undefined" ? null : (window.cookieStore ?? null);

export const markSession = async () => {
  await store()
    ?.set({
      name: SESSION_COOKIE.name,
      value: "1",
      path: "/",
      sameSite: "lax",
      expires: Date.now() + SESSION_COOKIE.maxAge * 1000,
    })
    .catch(() => undefined);
};

export const unmarkSession = async () => {
  await store()
    ?.delete({ name: SESSION_COOKIE.name, path: "/" })
    .catch(() => undefined);
};
