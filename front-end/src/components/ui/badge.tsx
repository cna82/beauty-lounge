import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const badgeVariants = cva(
  "group/badge inline-flex h-5.5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/45 has-data-[icon=inline-end]:pe-1.5 has-data-[icon=inline-start]:ps-1.5 aria-invalid:border-destructive aria-invalid:ring-destructive/20 [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground [a]:hover:bg-primary/90",
        secondary:
          "border-transparent bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80",
        outline: "border-border bg-transparent text-foreground [a]:hover:bg-muted",
        muted: "border-transparent bg-muted text-muted-foreground",
        gold: "border-transparent bg-gold/18 text-gold-foreground dark:bg-gold/22 dark:text-gold",
        success:
          "border-transparent bg-success/14 text-success dark:bg-success/20 dark:text-success",
        warning:
          "border-transparent bg-warning/18 text-warning-foreground dark:bg-warning/22 dark:text-warning",
        info: "border-transparent bg-info/14 text-info dark:bg-info/20 dark:text-info",
        destructive:
          "border-transparent bg-destructive/12 text-destructive focus-visible:ring-destructive/20 dark:bg-destructive/22 [a]:hover:bg-destructive/20",
        ghost: "border-transparent hover:bg-muted hover:text-muted-foreground",
        link: "border-transparent text-primary underline-offset-4 hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

function Badge({
  className,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props,
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  });
}

export { Badge, badgeVariants };
