import type { ColorKey } from "@/lib/colors";

export type Category = {
  id: string;
  name: string;
  color: ColorKey;
  description?: string;
};
