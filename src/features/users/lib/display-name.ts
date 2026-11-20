import type { User } from "@/shared/types/user";

export const displayName = (user: Pick<User, "name" | "username" | "email">) =>
  user.name || user.username || user.email;
