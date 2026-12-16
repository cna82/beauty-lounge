export type DashboardActivity = {
  visits: number;
  customers: number;
};

export type DashboardLine = {
  service_line_id: number;
  name: string;
  /** Customers attached to this line (their file number is the unique key). */
  customers: number;
  /** Distinct customers seen in the line during the last 30 days. */
  visitors: number;
  /** Visits performed in the line this month. */
  visits: number;
  /** Distinct customers seen in the line this month. */
  month_customers: number;
};

export type DashboardRecentVisit = {
  id: number;
  performed_at: string;
  first_name: string | null;
  last_name: string | null;
  file_number: number | null;
  service_name: string | null;
  service_line_name: string | null;
  expert_name: string | null;
};

export type DashboardTaskStats = {
  due_today: number;
  overdue: number;
  done_today: number;
};

export type DashboardData = {
  today: DashboardActivity;
  month: DashboardActivity & { new_customers: number };
  customers_total: number;
  lines: DashboardLine[];
  trend_weeks: { period: string; visits: number }[];
  recent_visits: DashboardRecentVisit[];
  tasks: DashboardTaskStats;
};
