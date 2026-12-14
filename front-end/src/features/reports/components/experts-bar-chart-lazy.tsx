"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

/** Code-split Recharts bar chart so it never blocks the initial page JS. */
export const LazyExpertsBarChart = dynamic(
  () => import("./experts-bar-chart").then((module) => module.ExpertsBarChart),
  {
    ssr: false,
    loading: () => <Skeleton className="h-80 w-full rounded-xl" />,
  },
);
