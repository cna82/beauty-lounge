"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Recharts is a heavy dependency. It is code-split into its own chunk so it
 * never blocks the initial page JS on dashboards that may not render it.
 */
export const LazyTrendChart = dynamic(
  () => import("./trend-chart").then((module) => module.TrendChart),
  {
    ssr: false,
    loading: () => <Skeleton className="h-72 w-full rounded-xl" />,
  },
);
