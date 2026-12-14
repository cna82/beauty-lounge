"use client";

import { flushSync } from "react-dom";
import { useTheme } from "next-themes";
import { Monitor, Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

type ThemeValue = "light" | "dark" | "system";

/**
 * Theme switch with three modes. Theme changes are wrapped in a View
 * Transition when the browser supports it, giving a smooth cross-fade; it
 * falls back to an instant swap (and respects prefers-reduced-motion).
 * The trigger icons are swapped purely with CSS so there is no hydration
 * mismatch, and the menu content only renders on the client.
 */
export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  function applyTheme(next: ThemeValue) {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const doc = document as Document & {
      startViewTransition?: (callback: () => void) => unknown;
    };

    if (reduce || typeof doc.startViewTransition !== "function") {
      setTheme(next);
      return;
    }

    doc.startViewTransition(() => {
      flushSync(() => setTheme(next));
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            className="text-muted-foreground hover:text-foreground"
            aria-label="تغییر پوسته روشن/تیره"
          />
        }
      >
        <Moon className="size-4 dark:hidden" aria-hidden="true" />
        <Sun className="hidden size-4 dark:block" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-40">
        <DropdownMenuRadioGroup
          value={theme ?? "system"}
          onValueChange={(value) => applyTheme(value as ThemeValue)}
        >
          <DropdownMenuLabel>پوسته</DropdownMenuLabel>
          <DropdownMenuRadioItem value="light" className="gap-2">
            <Sun className="size-4" />
            روشن
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="dark" className="gap-2">
            <Moon className="size-4" />
            تیره
          </DropdownMenuRadioItem>
          <DropdownMenuRadioItem value="system" className="gap-2">
            <Monitor className="size-4" />
            سیستم
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
