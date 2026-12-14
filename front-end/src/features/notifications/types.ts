export type AppNotification = {
  id: string;
  title: string | null;
  body: string | null;
  type: string | null;
  type_label: string | null;
  personnel_id: number | null;
  url: string | null;
  read: boolean;
  read_at: string | null;
  created_at: string | null;
};

export type NotificationFilter = "all" | "unread" | "read";

export type NotificationListParams = {
  page?: number;
  per_page?: number;
  filter?: NotificationFilter;
};

export type Paginated<T> = {
  data: T[];
  meta: { current_page: number; last_page: number; per_page: number; total: number };
};
