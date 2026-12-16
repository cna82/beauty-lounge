import { TasksPanel } from "@/features/tasks/components/tasks-panel";

export const instant = false;
export const metadata = { title: "وظایف روزانه" };

export default function AdminTasksPage() {
  return <TasksPanel />;
}
