"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

/** Recharts is heavy; split it out so the dashboard shell renders instantly. */
export const LazyVisitsTrendChart = dynamic(
  () => import("./visits-trend-chart").then((module) => module.VisitsTrendChart),
  {
    ssr: false,
    loading: () => <Skeleton className="h-64 w-full rounded-xl" />,
  },
);
