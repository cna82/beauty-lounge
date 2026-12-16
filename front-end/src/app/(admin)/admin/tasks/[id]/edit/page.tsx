import { EditTaskView } from "@/features/tasks/components/edit-task-view";

export const instant = false;
export const metadata = { title: "ویرایش وظیفه" };

export default function AdminEditTaskPage() {
  return <EditTaskView />;
}
