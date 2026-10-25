import type { ColorKey } from "@/lib/colors";

export type MemberStatus = "available" | "busy" | "away";

export type Department =
  | "product"
  | "design"
  | "engineering"
  | "marketing"
  | "support";

export type Member = {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  department: Department;
  location: string;
  initials: string;
  color: ColorKey;
  status: MemberStatus;
  workHours: [number, number];
};

export const DEPARTMENT_LABELS: Record<Department, string> = {
  product: "Produit",
  design: "Design",
  engineering: "Tech",
  marketing: "Marketing",
  support: "Support",
};
