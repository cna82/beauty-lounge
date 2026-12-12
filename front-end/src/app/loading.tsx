import { PageSkeleton } from "@/components/states/loading-skeletons";

export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-5xl p-4 md:p-6">
      <PageSkeleton />
    </div>
  );
}
