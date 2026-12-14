"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";

/**
 * Recharts is a heavy dependency, so the donut is code-split into its own
 * chunk and never blocks the initial paint of the reports screen.
 */
export const LazyLinesDonut = dynamic(
  () => import("./lines-donut").then((module) => module.LinesDonut),
  {
    ssr: false,
    loading: () => <Skeleton className="h-56 w-full rounded-xl" />,
  },
);
