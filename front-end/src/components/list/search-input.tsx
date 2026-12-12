import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";

/**
 * Standard search field: leading search icon + clear affordance, RTL-aware
 * (icon on the inline-end side). Controlled through `onValueChange`.
 */
export function SearchInput({
  value,
  onValueChange,
  placeholder = "جستجو…",
  className,
  wrapperClassName,
  ...props
}: {
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  wrapperClassName?: string;
} & Omit<React.ComponentProps<"input">, "value" | "onChange" | "type">) {
  return (
    <div className={cn("relative min-w-56 flex-1", wrapperClassName)}>
      <Search
        className="pointer-events-none absolute inset-y-0 end-3 my-auto size-4 text-muted-foreground"
        aria-hidden="true"
      />
      <Input
        type="search"
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        placeholder={placeholder}
        className={cn("pe-9", className)}
        {...props}
      />
    </div>
  );
}
