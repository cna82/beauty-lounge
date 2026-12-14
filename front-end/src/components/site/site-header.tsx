"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpLeft, CalendarCheck, ChevronDown, Clock, MapPin, Phone, X } from "lucide-react";
import { cn } from "cn";
import { siteConfig, siteNav, type SiteNavItem } from "@/config/site";
import { categoryLabel, featuredServices } from "@/config/services";
import { SiteLogo } from "./logo";
import { ServiceIcon } from "./service-icon";
import { buttonClass } from "./primitives";

export function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/* ------------------------------------------------------------------ *
 *  Mega menu
 * ------------------------------------------------------------------ */

function ServicesMega({ onNavigate }: { onNavigate: () => void }) {
  return (
    <div
      id="services-mega"
      className="mega-panel border-ink/8 bg-paper absolute start-0 top-[calc(100%+0.5rem)] z-50 w-[min(56rem,calc(100vw-3rem))] overflow-hidden rounded-[1.4rem] border shadow-[0_40px_80px_-40px_rgba(23,59,49,0.45)]"
    >
      <div className="grid md:grid-cols-[minmax(0,1fr)_15.5rem]">
        <div className="p-5 md:p-6">
          <p className="mb-4 text-[0.7rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
            خدمات پرطرفدار
          </p>
          <ul className="grid gap-1 sm:grid-cols-2">
            {featuredServices.map((service) => (
              <li key={service.slug}>
                <Link
                  href={`/services/${service.slug}`}
                  onClick={onNavigate}
                  className="group hover:bg-sage-soft/60 flex items-start gap-3 rounded-xl p-3 transition-colors"
                >
                  <span className="bg-sage-soft text-jade-deep group-hover:bg-jade group-hover:text-cream mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full transition-colors">
                    <ServiceIcon name={service.icon} className="size-4" />
                  </span>
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-jade-deep text-[0.85rem] font-semibold">
                      {service.title}
                    </span>
                    <span className="line-clamp-1 text-[0.71rem] text-muted-foreground">
                      {categoryLabel(service.category)} · {service.duration}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="border-ink/8 mt-4 flex items-center justify-between border-t pt-4">
            <Link
              href="/services"
              onClick={onNavigate}
              className="link-arrow text-jade inline-flex items-center gap-1.5 text-[0.78rem] font-semibold"
            >
              همهٔ خدمات
              <ArrowUpLeft aria-hidden="true" className="size-4" />
            </Link>
            <Link
              href="/gallery"
              onClick={onNavigate}
              className="hover:text-jade-deep text-[0.78rem] text-muted-foreground transition-colors"
            >
              نمونهٔ نتایج
            </Link>
          </div>
        </div>

        <div className="line-pattern bg-jade-deep text-cream relative flex flex-col justify-between gap-5 p-6">
          <div>
            <p className="serif text-champagne text-[0.62rem] tracking-[0.3em] uppercase">
              Not sure where to start?
            </p>
            <p className="display mt-3 text-[1.15rem] leading-8">
              نمی‌دانید کدام خدمت برای شما مناسب است؟
            </p>
            <p className="text-cream/70 mt-2 text-[0.78rem] leading-6">
              یک گفت‌وگوی کوتاه کافی است تا مسیر مراقبت را با هم انتخاب کنیم.
            </p>
          </div>
          <Link
            href="/booking"
            onClick={onNavigate}
            className={buttonClass("gold", "sm", "w-full")}
          >
            <CalendarCheck aria-hidden="true" className="size-4" />
            رزرو مشاوره
          </Link>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 *  Mobile drawer
 * ------------------------------------------------------------------ */

const drawerFocusable =
  'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';

function MobileDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    restoreRef.current = document.activeElement as HTMLElement | null;
    const { body } = document;
    const previousOverflow = body.style.overflow;
    body.style.overflow = "hidden";

    const raf = requestAnimationFrame(() => closeRef.current?.focus());

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;

      const nodes = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(drawerFocusable),
      ).filter((node) => node.offsetParent !== null || node === document.activeElement);
      if (nodes.length === 0) return;

      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      const active = document.activeElement;

      if (event.shiftKey && active === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first?.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKeyDown);
      body.style.overflow = previousOverflow;
      restoreRef.current?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      ref={panelRef}
      id="site-mobile-drawer"
      role="dialog"
      aria-modal="true"
      aria-label="منوی سایت"
      className="site-drawer"
    >
      <div className="site-container flex h-[4.6rem] shrink-0 items-center justify-between">
        <SiteLogo />
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="بستن منو"
          className="border-ink/10 bg-paper/70 text-jade-deep flex size-10 items-center justify-center rounded-full border"
        >
          <X aria-hidden="true" className="size-5" />
        </button>
      </div>

      <div className="site-container flex-1 pt-4 pb-8">
        <nav aria-label="ناوبری موبایل">
          <ul className="flex flex-col">
            {siteNav.map((item, index) => (
              <li
                key={item.href}
                className="drawer-item border-ink/8 border-b"
                style={{ "--i": index } as React.CSSProperties}
              >
                <Link
                  href={item.href}
                  onClick={onClose}
                  className="display text-jade-deep flex items-center justify-between py-3.5 text-[1.35rem]"
                >
                  {item.label}
                  <ArrowUpLeft aria-hidden="true" className="text-champagne size-5" />
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="drawer-item mt-6" style={{ "--i": siteNav.length } as React.CSSProperties}>
          <p className="mb-2 text-[0.7rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
            پیشنهاد ما
          </p>
          <div className="flex flex-wrap gap-2">
            {featuredServices.slice(0, 4).map((service) => (
              <Link
                key={service.slug}
                href={`/services/${service.slug}`}
                onClick={onClose}
                className="chip"
              >
                {service.title}
              </Link>
            ))}
          </div>
        </div>

        <div
          className="drawer-item mt-7 grid gap-2.5"
          style={{ "--i": siteNav.length + 1 } as React.CSSProperties}
        >
          <Link href="/booking" onClick={onClose} className={buttonClass("jade", "lg", "w-full")}>
            <CalendarCheck aria-hidden="true" className="size-4" />
            رزرو نوبت
          </Link>
          <a
            href={`tel:${siteConfig.contact.phone}`}
            className={buttonClass("outline", "md", "w-full")}
          >
            <Phone aria-hidden="true" className="size-4" />
            تماس با ما
          </a>
        </div>

        <div className="mt-6 space-y-2 text-[0.78rem] text-muted-foreground">
          <p className="flex items-start gap-2">
            <MapPin aria-hidden="true" className="text-jade mt-0.5 size-4 shrink-0" />
            {siteConfig.contact.address}
          </p>
          <p className="flex items-center gap-2">
            <Clock aria-hidden="true" className="text-jade size-4 shrink-0" />
            {siteConfig.hours[0]?.days}: {siteConfig.hours[0]?.time}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 *  Header
 * ------------------------------------------------------------------ */

export function SiteHeader() {
  const [pathname, setPathname] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navRef = useRef<HTMLDivElement>(null);
  const megaTriggerRef = useRef<HTMLButtonElement>(null);

  const closeAll = useCallback(() => {
    setMegaOpen(false);
    setDrawerOpen(false);
  }, []);

  useEffect(() => {
    const raf = requestAnimationFrame(() => setPathname(window.location.pathname));

    return () => cancelAnimationFrame(raf);
  }, []);

  // Smart-sticky: hide on scroll down, reveal on scroll up.
  useEffect(() => {
    let lastY = window.scrollY;
    let ticking = false;

    const onScroll = () => {
      if (ticking) return;
      ticking = true;

      requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 12);
        if (y > 170 && y > lastY + 4) setHidden(true);
        else if (y < lastY - 4 || y <= 80) setHidden(false);
        lastY = y;
        ticking = false;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close transient navigation on route transitions and back/forward.
  useEffect(() => {
    const onPop = () => {
      setPathname(window.location.pathname);
      closeAll();
    };
    window.addEventListener("popstate", onPop);

    return () => window.removeEventListener("popstate", onPop);
  }, [closeAll]);

  // Outside click + Escape for the mega menu.
  useEffect(() => {
    if (!megaOpen) return;

    const onPointerDown = (event: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setMegaOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMegaOpen(false);
        megaTriggerRef.current?.focus();
      }
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [megaOpen]);

  // Close the drawer if the viewport grows to desktop.
  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const onChange = () => {
      if (media.matches) setDrawerOpen(false);
    };
    media.addEventListener("change", onChange);

    return () => media.removeEventListener("change", onChange);
  }, []);

  const onNavigate = useCallback(
    (href?: string) => {
      if (href) setPathname(href);
      closeAll();
    },
    [closeAll],
  );

  const renderNavItem = (item: SiteNavItem) => {
    if (item.href === "/services") {
      return (
        <li
          key={item.href}
          className="relative"
          onMouseEnter={() => setMegaOpen(true)}
          onMouseLeave={() => setMegaOpen(false)}
        >
          <button
            ref={megaTriggerRef}
            type="button"
            aria-expanded={megaOpen}
            aria-controls="services-mega"
            aria-current={isActivePath(pathname, item.href) ? "page" : undefined}
            onClick={() => setMegaOpen((value) => !value)}
            className="nav-link gap-1"
          >
            {item.label}
            <ChevronDown
              aria-hidden="true"
              className={cn("size-3.5 transition-transform duration-300", megaOpen && "rotate-180")}
            />
          </button>
          {megaOpen ? (
            <div onMouseEnter={() => setMegaOpen(true)}>
              <ServicesMega onNavigate={() => onNavigate()} />
            </div>
          ) : null}
        </li>
      );
    }

    return (
      <li key={item.href}>
        <Link
          href={item.href}
          aria-current={isActivePath(pathname, item.href) ? "page" : undefined}
          onClick={() => onNavigate(item.href)}
          className="nav-link"
        >
          {item.label}
        </Link>
      </li>
    );
  };

  return (
    <>
      <header
        className="site-header"
        data-scrolled={scrolled}
        data-hidden={hidden && !drawerOpen && !megaOpen}
      >
        <div className="site-container flex h-[4.4rem] items-center justify-between gap-3 md:h-[4.9rem]">
          <SiteLogo />

          <div ref={navRef} className="hidden items-center lg:flex">
            <nav aria-label="ناوبری اصلی">
              <ul className="flex items-center gap-0.5">{siteNav.map(renderNavItem)}</ul>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <a
              href={`tel:${siteConfig.contact.phone}`}
              className="text-jade-deep hover:bg-sage-soft/60 hidden items-center gap-2 rounded-full px-3 py-2 text-[0.78rem] font-medium transition-colors xl:inline-flex"
            >
              <Phone aria-hidden="true" className="text-jade size-4" />
              <span dir="ltr" className="font-mono text-[0.76rem] tracking-tight">
                {siteConfig.contact.phoneDisplay}
              </span>
            </a>

            <Link
              href="/booking"
              onClick={() => onNavigate("/booking")}
              className={buttonClass("jade", "sm", "hidden sm:inline-flex")}
            >
              <CalendarCheck aria-hidden="true" className="size-4" />
              رزرو نوبت
            </Link>

            <button
              type="button"
              aria-label="باز کردن منو"
              aria-expanded={drawerOpen}
              aria-controls="site-mobile-drawer"
              onClick={() => setDrawerOpen(true)}
              className="burger border-ink/10 bg-paper/70 text-jade-deep flex size-10 flex-col items-center justify-center gap-[5px] rounded-full border lg:hidden"
            >
              <span className="burger-line" />
              <span className="burger-line" />
              <span className="burger-line" />
            </button>
          </div>
        </div>
      </header>

      <MobileDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} />
    </>
  );
}
