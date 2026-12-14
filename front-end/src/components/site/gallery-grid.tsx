"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "cn";
import { categoryLabel, serviceCategories, type ServiceCategoryKey } from "@/config/services";
import { gallery, galleryNote, type GalleryItem } from "@/config/content";
import { PlaceholderArt } from "./decor";

type Filter = ServiceCategoryKey | "all";

const filters: { key: Filter; label: string }[] = [
  { key: "all", label: "همه" },
  ...serviceCategories.map((category) => ({ key: category.key, label: category.label })),
];

export function GalleryGrid() {
  const [filter, setFilter] = useState<Filter>("all");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const items = useMemo(
    () => (filter === "all" ? gallery : gallery.filter((item) => item.category === filter)),
    [filter],
  );

  const close = useCallback(() => setActiveIndex(null), []);

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-center gap-2">
        {filters.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => {
              setFilter(item.key);
              setActiveIndex(null);
            }}
            aria-pressed={filter === item.key}
            className={cn(
              "rounded-full border px-4 py-1.5 text-[0.78rem] transition-colors",
              filter === item.key
                ? "border-jade bg-jade text-cream"
                : "border-ink/12 bg-paper/50 hover:border-jade/40 hover:text-jade-deep text-muted-foreground",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>

      <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, index) => (
          <li key={item.slug}>
            <button
              type="button"
              onClick={() => setActiveIndex(index)}
              className="group border-ink/8 relative block w-full overflow-hidden rounded-[1.4rem] border text-start shadow-[var(--site-shadow-soft)] transition-transform duration-500 hover:-translate-y-1"
              aria-label={`بزرگ‌نمایی: ${item.title}`}
            >
              <span className="relative block aspect-[4/5]">
                <PlaceholderArt tone={item.beforeTone} dense />
                <span className="absolute inset-0 bg-[linear-gradient(180deg,transparent_55%,rgba(23,59,49,0.58))] opacity-90 transition-opacity group-hover:opacity-100" />
              </span>
              <span className="text-cream absolute inset-x-0 bottom-0 z-2 flex items-end justify-between gap-3 p-5">
                <span className="flex flex-col gap-1">
                  <span className="text-champagne text-[0.65rem] tracking-[0.12em] uppercase">
                    {categoryLabel(item.category)}
                  </span>
                  <span className="display text-[1.05rem]">{item.title}</span>
                </span>
                <span className="border-cream/35 bg-cream/10 flex size-8 items-center justify-center rounded-full border backdrop-blur">
                  <ChevronLeft aria-hidden="true" className="size-4" />
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      <p className="mt-6 text-[0.72rem] leading-6 text-muted-foreground/85">{galleryNote}</p>

      {activeIndex !== null ? (
        <Lightbox items={items} index={activeIndex} onClose={close} onChange={setActiveIndex} />
      ) : null}
    </div>
  );
}

function Lightbox({
  items,
  index,
  onClose,
  onChange,
}: {
  items: GalleryItem[];
  index: number;
  onClose: () => void;
  onChange: (index: number) => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  const item = items[index];

  useEffect(() => {
    restoreRef.current = document.activeElement as HTMLElement | null;
    const { body } = document;
    const previous = body.style.overflow;
    body.style.overflow = "hidden";
    const raf = requestAnimationFrame(() => closeRef.current?.focus());

    return () => {
      cancelAnimationFrame(raf);
      body.style.overflow = previous;
      restoreRef.current?.focus?.();
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === "ArrowLeft") {
        onChange((index + 1) % items.length);
      }
      if (event.key === "ArrowRight") {
        onChange((index - 1 + items.length) % items.length);
      }
      if (event.key === "Tab" && panelRef.current) {
        const nodes = Array.from(
          panelRef.current.querySelectorAll<HTMLElement>("button:not([disabled])"),
        );
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };

    document.addEventListener("keydown", onKeyDown);

    return () => document.removeEventListener("keydown", onKeyDown);
  }, [index, items.length, onChange, onClose]);

  if (!item) return null;

  const prev = () => onChange((index - 1 + items.length) % items.length);
  const next = () => onChange((index + 1) % items.length);

  return (
    <div
      className="bg-jade-deep/70 fixed inset-0 z-[100] flex items-center justify-center p-3 backdrop-blur-md sm:p-6"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={item.title}
        className="bg-paper relative flex max-h-[92svh] w-full max-w-3xl flex-col overflow-hidden rounded-[1.6rem] shadow-[var(--site-shadow-float)]"
      >
        <div className="border-ink/8 flex items-center justify-between gap-4 border-b px-5 py-3.5">
          <div className="flex flex-col">
            <span className="text-champagne text-[0.65rem] tracking-[0.12em] uppercase">
              {categoryLabel(item.category)}
            </span>
            <h2 className="display text-jade-deep text-[1rem]">{item.title}</h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="بستن گالری"
            className="border-ink/10 text-jade-deep flex size-9 items-center justify-center rounded-full border transition-colors hover:bg-muted"
          >
            <X aria-hidden="true" className="size-4" />
          </button>
        </div>

        <div className="bg-ink/8 grid flex-1 grid-cols-2 gap-px overflow-y-auto">
          <div className="bg-cream relative aspect-[4/5]">
            <PlaceholderArt tone={item.beforeTone} dense />
            <span className="ba-label start-3">پیش</span>
          </div>
          <div className="bg-cream relative aspect-[4/5]">
            <PlaceholderArt tone={item.afterTone} dense />
            <span className="ba-label end-3">بعد</span>
          </div>
        </div>

        <div className="border-ink/8 flex flex-col gap-3 border-t px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[0.72rem] leading-6 text-muted-foreground">{item.note}</p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={next}
              aria-label="نمونهٔ بعدی"
              className="border-ink/10 text-jade-deep flex size-9 items-center justify-center rounded-full border transition-colors hover:bg-muted"
            >
              <ChevronRight aria-hidden="true" className="size-4" />
            </button>
            <span className="text-[0.7rem] text-muted-foreground">
              {(index + 1).toLocaleString("fa-IR")} / {items.length.toLocaleString("fa-IR")}
            </span>
            <button
              type="button"
              onClick={prev}
              aria-label="نمونهٔ قبلی"
              className="border-ink/10 text-jade-deep flex size-9 items-center justify-center rounded-full border transition-colors hover:bg-muted"
            >
              <ChevronLeft aria-hidden="true" className="size-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
