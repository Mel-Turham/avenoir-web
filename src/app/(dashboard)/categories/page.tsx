import type { Metadata } from "next";
import { CategoriesView } from "@/features/categories/components/categories-view";

export const metadata: Metadata = { title: "Catégories" };

export const instant = false;

export default function Page() {
  return <CategoriesView />;
}
