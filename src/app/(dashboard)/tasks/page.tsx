import type { Metadata } from "next";
import { TasksView } from "@/features/tasks/components/tasks-view";

export const metadata: Metadata = { title: "Tâches" };

export const instant = false;

export default function Page() {
  return <TasksView />;
}
