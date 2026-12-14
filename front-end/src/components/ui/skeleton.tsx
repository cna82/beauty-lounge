import { cn } from "cn";

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn(
        "after:animate-shimmer relative overflow-hidden rounded-lg bg-surface-3/80 after:absolute after:inset-0 after:content-['']",
        className,
      )}
      {...props}
    />
  );
}

export { Skeleton };
