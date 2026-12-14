"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { CornerDownLeft, Monitor, Moon, Search, Sun } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { adminNavSections, type NavItem } from "./nav-config";

type Command = {
  id: string;
  label: string;
  hint: string;
  icon: NavItem["icon"];
  run: () => void;
  keywords?: string;
};

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const router = useRouter();
  const { setTheme } = useTheme();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const commands = useMemo<Command[]>(() => {
    const nav: Command[] = adminNavSections.flatMap((section) =>
      section.items.map((item) => ({
        id: `nav:${item.href}`,
        label: item.label,
        hint: section.label,
        icon: item.icon,
        keywords: item.keywords,
        run: () => {
          router.push(item.href);
          onOpenChange(false);
        },
      })),
    );

    const themeCommands: Command[] = [
      {
        id: "theme:light",
        label: "پوسته روشن",
        hint: "نمایش",
        icon: Sun,
        run: () => setTheme("light"),
      },
      {
        id: "theme:dark",
        label: "پوسته تیره",
        hint: "نمایش",
        icon: Moon,
        run: () => setTheme("dark"),
      },
      {
        id: "theme:system",
        label: "پوسته سیستم",
        hint: "نمایش",
        icon: Monitor,
        run: () => setTheme("system"),
      },
    ];

    return [...nav, ...themeCommands];
  }, [onOpenChange, router, setTheme]);

  const results = useMemo(() => {
    const q = query.trim();
    if (!q) return commands;
    const needle = q.replace(/[يى]/g, "ی").replace(/ك/g, "ک").toLowerCase();
    return commands.filter((command) => {
      const haystack = `${command.label} ${command.hint} ${command.keywords ?? ""}`.toLowerCase();
      return haystack.includes(needle);
    });
  }, [commands, query]);

  useEffect(() => {
    const node = listRef.current?.querySelector<HTMLElement>(
      `[data-command-index="${activeIndex}"]`,
    );
    node?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, results]);

  // Reset the query/selection when the palette closes (state updates happen in
  // the event handler, not in an effect).
  function handleOpenChange(next: boolean) {
    if (!next) {
      setQuery("");
      setActiveIndex(0);
    }
    onOpenChange(next);
  }

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((index) => (results.length ? (index + 1) % results.length : 0));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) =>
        results.length ? (index - 1 + results.length) % results.length : 0,
      );
    } else if (event.key === "Enter") {
      event.preventDefault();
      results[activeIndex]?.run();
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={false}
        className="top-[14%] max-w-[calc(100%-2rem)] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-lg"
        onKeyDown={onKeyDown}
      >
        <DialogTitle className="sr-only">جستجوی سریع</DialogTitle>

        <div className="flex items-center gap-2.5 border-b border-border/70 px-4">
          <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <input
            autoFocus
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActiveIndex(0);
            }}
            placeholder="جستجوی صفحه یا اقدام…"
            aria-label="جستجوی سریع"
            className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          <kbd className="hidden shrink-0 rounded-md border border-border bg-surface-2 px-1.5 py-0.5 font-mono text-[0.625rem] text-muted-foreground sm:inline-block">
            ESC
          </kbd>
        </div>

        <div ref={listRef} className="max-h-[22rem] overflow-y-auto p-2">
          {results.length === 0 ? (
            <p className="px-3 py-10 text-center text-caption text-muted-foreground">
              نتیجه‌ای یافت نشد.
            </p>
          ) : (
            <ul role="listbox" aria-label="نتایج">
              {results.map((command, index) => {
                const Icon = command.icon;
                const active = index === activeIndex;
                return (
                  <li key={command.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={active}
                      data-command-index={index}
                      onMouseMove={() => setActiveIndex(index)}
                      onClick={command.run}
                      className={cn(
                        "flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-start text-sm transition-colors outline-none",
                        active ? "bg-accent text-accent-foreground" : "text-foreground/80",
                      )}
                    >
                      <span
                        className={cn(
                          "flex size-7 shrink-0 items-center justify-center rounded-md transition-colors",
                          active
                            ? "bg-primary/12 text-primary"
                            : "bg-surface-2 text-muted-foreground",
                        )}
                      >
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <span className="flex-1 truncate">{command.label}</span>
                      <span className="text-caption text-muted-foreground">{command.hint}</span>
                      {active ? (
                        <CornerDownLeft
                          className="size-3.5 text-muted-foreground"
                          aria-hidden="true"
                        />
                      ) : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border/70 bg-surface-2/50 px-4 py-2 text-[0.6875rem] text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <kbd className="rounded border border-border bg-card px-1 py-0.5 font-mono">↑↓</kbd>
            جابه‌جایی
          </span>
          <span className="flex items-center gap-1.5">
            <kbd className="rounded border border-border bg-card px-1 py-0.5 font-mono">↵</kbd>
            انتخاب
          </span>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/** Registers the global ⌘K / Ctrl+K shortcut. */
export function useCommandShortcut(onTrigger: () => void) {
  useEffect(() => {
    function handler(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onTrigger();
      }
    }
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onTrigger]);
}
