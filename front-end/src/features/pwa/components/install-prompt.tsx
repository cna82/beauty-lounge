"use client";

import { Download, Share2, X } from "lucide-react";
import { BrandMark } from "@/components/brand/brand-logo";
import { Button } from "@/components/ui/button";
import { pwaConfig } from "@/config/pwa";
import {
  clearInstallPromptEvent,
  dismissInstallPrompt,
  markAppInstalled,
  useInstallPromptSnapshot,
} from "@/hooks/use-install-prompt";
import { shouldShowInstallPrompt } from "@/lib/pwa";
import { cn } from "@/lib/utils";

/**
 * Small, dismissible install card for the panel.
 *
 * Chrome/Edge/Android use `beforeinstallprompt`. iOS Safari has no such event,
 * so the same card shows the short "Share → Add to Home Screen" guide instead.
 * Dismissals are remembered for `pwaConfig.installDismissDays` days and the
 * card is hidden entirely once the app runs standalone.
 */
export function InstallPrompt({ className }: { className?: string }) {
  const environment = useInstallPromptSnapshot();

  const visible =
    environment.ready &&
    shouldShowInstallPrompt({
      now: environment.now,
      dismissedUntil: environment.dismissedUntil,
      standalone: environment.standalone,
      canInstall: environment.canInstall,
    });

  async function install() {
    const event = environment.promptEvent;
    if (!event) return;

    try {
      await event.prompt();
      const choice = await event.userChoice;

      if (choice.outcome === "accepted") {
        markAppInstalled();
      } else {
        clearInstallPromptEvent();
      }
    } catch {
      // The browser can reject a stale prompt; drop it so the UI stays honest.
      clearInstallPromptEvent();
    }
  }

  if (!visible) return null;

  return (
    <aside
      className={cn(
        "flex items-start gap-3 rounded-2xl border border-border/80 bg-card p-3 shadow-soft sm:items-center sm:p-3.5",
        className,
      )}
      aria-label="نصب اپلیکیشن"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-gold-gradient shadow-xs">
        <BrandMark className="size-6" />
      </span>

      <div className="min-w-0 flex-1">
        <p className="text-subheading">نصب اپلیکیشن بیوتی لانژ</p>
        {environment.ios ? (
          <p className="mt-1 flex flex-wrap items-center gap-1 text-caption text-muted-foreground">
            در Safari روی
            <Share2 className="size-4 shrink-0 text-primary" aria-hidden="true" />
            بزنید، سپس «افزودن به صفحهٔ اصلی» را انتخاب کنید.
          </p>
        ) : (
          <p className="mt-1 text-caption text-muted-foreground">
            دسترسی سریع‌تر از صفحهٔ اصلی، بدون نوار مرورگر.
          </p>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-1">
        {environment.ios ? null : (
          <Button size="sm" variant="brand" onClick={install} disabled={!environment.promptEvent}>
            <Download aria-hidden="true" className="size-4" />
            نصب
          </Button>
        )}
        <Button
          size="icon-sm"
          variant="ghost"
          onClick={() => dismissInstallPrompt(pwaConfig.installDismissDays)}
          aria-label="بستن پیشنهاد نصب"
          className="text-muted-foreground"
        >
          <X aria-hidden="true" className="size-4" />
        </Button>
      </div>
    </aside>
  );
}
