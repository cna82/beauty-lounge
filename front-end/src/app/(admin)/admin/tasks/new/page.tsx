import { NewTaskView } from "@/features/tasks/components/new-task-view";

export const instant = false;
export const metadata = { title: "ارسال وظیفه" };

export default function AdminNewTaskPage() {
  return <NewTaskView />;
}
