export type TaskStatus = "pending" | "in_progress" | "done" | "cancelled";
export type TaskPriority = "low" | "normal" | "high";
export type TaskRecurrence = "none" | "daily" | "weekly" | "monthly";

export type TaskUserRef = { id: number; name: string | null };

export type Task = {
  id: number;
  title: string;
  description: string | null;
  assignee_id: number;
  assignee: TaskUserRef | null;
  created_by: TaskUserRef | null;
  due_date: string;
  due_time: string | null;
  recurrence: TaskRecurrence;
  recurrence_label: string;
  priority: TaskPriority;
  priority_label: string;
  status: TaskStatus;
  status_label: string;
  completed_at: string | null;
  is_overdue: boolean;
  source_task_id: number | null;
  notes: string | null;
  created_at?: string;
};

export type TaskPayload = {
  title: string;
  description?: string | null;
  assignee_id?: number;
  due_date: string;
  due_time?: string | null;
  recurrence?: TaskRecurrence;
  priority?: TaskPriority;
  status?: TaskStatus;
  notes?: string | null;
};

/** Same task sent to several experts at once. */
export type AssignTaskPayload = Omit<TaskPayload, "assignee_id" | "status"> & {
  assignee_ids: number[];
};

export type AssigneeOption = { id: number; name: string | null; phone: string | null };

export type OptionRef<T extends string> = { value: T; label: string };

export type TaskMeta = {
  assignees: AssigneeOption[];
  statuses: OptionRef<TaskStatus>[];
  recurrences: OptionRef<TaskRecurrence>[];
  priorities: OptionRef<TaskPriority>[];
};

export type TaskListParams = {
  page?: number;
  per_page?: number;
  search?: string;
  assignee_id?: number;
  status?: TaskStatus;
  priority?: TaskPriority;
  recurrence?: TaskRecurrence;
  from?: string;
  to?: string;
  scope?: "today" | "upcoming" | "overdue" | "open";
  sort_by?: string;
  sort_dir?: "asc" | "desc";
};

export type MyTaskListParams = {
  page?: number;
  per_page?: number;
  status?: TaskStatus;
  scope?: "today" | "upcoming" | "overdue" | "open";
};

export type Paginated<T> = {
  data: T[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
};

export const STATUS_TONES: Record<
  TaskStatus,
  "default" | "muted" | "success" | "warning" | "destructive"
> = {
  pending: "warning",
  in_progress: "default",
  done: "success",
  cancelled: "muted",
};

export const PRIORITY_TONES: Record<TaskPriority, "default" | "muted" | "destructive"> = {
  low: "muted",
  normal: "default",
  high: "destructive",
};
