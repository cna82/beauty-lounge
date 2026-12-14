import Link from "next/link";
import { CalendarCheck, Phone } from "lucide-react";
import { siteConfig } from "@/config/site";

/**
 * Mobile-only floating action bar. Two thumb-sized actions (call / book),
 * safe-area aware, with a subtle glass surface so content stays legible.
 */
export function MobileActionBar() {
  return (
    <div className="mobile-bar pointer-events-none fixed inset-x-0 bottom-0 z-50 md:hidden">
      <div className="border-ink/10 bg-paper/90 pointer-events-auto mx-3 mb-1 grid grid-cols-2 gap-2 rounded-2xl border p-1.5 shadow-[0_24px_50px_-24px_rgba(23,59,49,0.5)] backdrop-blur-xl">
        <a
          href={`tel:${siteConfig.contact.phone}`}
          className="border-ink/10 bg-cream/70 text-jade-deep flex min-h-11 items-center justify-center gap-2 rounded-xl border text-[0.85rem] font-semibold"
        >
          <Phone aria-hidden="true" className="text-jade size-4" />
          تماس
        </a>
        <Link
          href="/booking"
          className="bg-jade-deep text-cream flex min-h-11 items-center justify-center gap-2 rounded-xl text-[0.85rem] font-semibold"
        >
          <CalendarCheck aria-hidden="true" className="size-4" />
          رزرو نوبت
        </Link>
      </div>
    </div>
  );
}
