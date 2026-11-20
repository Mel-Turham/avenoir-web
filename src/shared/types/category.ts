import type { UserColor } from "@/shared/types/user";

export type Category = {
  id: string;
  name: string;
  color: UserColor;
  description?: string;
};
