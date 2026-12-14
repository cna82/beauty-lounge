"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { cn } from "cn";

/** Back-to-top control; respects reduced motion and appears after the hero. */
export function BackToTop({ className }: { className?: string }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 640);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <button
      type="button"
      data-visible={visible}
      onClick={() => {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      }}
      aria-label="بازگشت به بالای صفحه"
      className={cn(
        "to-top border-ink/10 bg-paper/80 text-jade-deep hover:bg-paper flex size-10 items-center justify-center rounded-full border shadow-[0_16px_30px_-20px_rgba(23,59,49,0.5)] backdrop-blur transition-colors",
        className,
      )}
    >
      <ArrowUp aria-hidden="true" className="size-4" />
    </button>
  );
}
