export type DashboardSummary = {
  revenue: number;
  visits: number;
  customers: number;
  new_customers: number;
  avg_per_visit: number;
};

export type DashboardRecentVisit = {
  id: number;
  price: number;
  performed_at: string;
  first_name: string | null;
  last_name: string | null;
  file_number: number | null;
  service_name: string | null;
};

export type DashboardData = {
  today: DashboardSummary;
  month: DashboardSummary;
  customers_total: number;
  trend_weeks: { period: string; revenue: number; visits: number }[];
  recent_visits: DashboardRecentVisit[];
};
