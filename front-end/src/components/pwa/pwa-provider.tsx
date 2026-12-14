"use client";

import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { useOnlineStatus } from "@/hooks/use-online-status";
import { pwaConfig } from "@/config/pwa";

/** Internal panel links while offline go to the precached offline page. */
function useOfflineNavigationGuard() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (navigator.onLine) return;
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      const target = event.target as Element | null;
      const anchor = target?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;

      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === pwaConfig.offlineUrl) return;
      if (url.hash && url.pathname === window.location.pathname) return;

      event.preventDefault();
      window.location.assign(pwaConfig.offlineUrl);
    };

    document.addEventListener("click", onClick, true);

    return () => document.removeEventListener("click", onClick, true);
  }, []);
}

/**
 * PWA runtime for the panel:
 *  - registers the service worker in production + secure contexts only;
 *  - offers a deliberate update action (never auto-reloads an unsaved form);
 *  - surfaces online/offline transitions with Persian toasts.
 *
 * Mounted by `AdminShell` and `SimplePanelShell`, never by the public site.
 * The worker itself also bypasses public-site requests, so a previously
 * registered worker cannot change the showcase's behaviour.
 */
export function PwaProvider() {
  const online = useOnlineStatus();
  const wasOffline = useRef(false);

  useOfflineNavigationGuard();

  // Register / update the service worker.
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;

    if (process.env.NODE_ENV !== "production") {
      // A production build may have been served on the same origin. Make sure
      // development is never controlled by an old worker.
      navigator.serviceWorker
        .getRegistrations()
        .then((registrations) =>
          Promise.all(registrations.map((registration) => registration.unregister())),
        )
        .then(() => ("caches" in window ? caches.keys() : Promise.resolve([])))
        .then((keys) =>
          Promise.all(keys.filter((key) => key.startsWith("bl-")).map((key) => caches.delete(key))),
        )
        .catch(() => {});
      return;
    }

    if (!window.isSecureContext) return;

    let disposed = false;
    let awaitingControllerChange = false;
    let waitingWorker: ServiceWorker | null = null;

    const promptUpdate = (worker: ServiceWorker) => {
      waitingWorker = worker;

      toast.info("نسخهٔ جدید آماده است", {
        id: "pwa-update",
        description: "برای دریافت آخرین تغییرات، اپلیکیشن را به‌روزرسانی کنید.",
        duration: Number.POSITIVE_INFINITY,
        action: {
          label: "به‌روزرسانی",
          onClick: () => {
            awaitingControllerChange = true;
            waitingWorker?.postMessage({ type: "SKIP_WAITING" });
          },
        },
        cancel: {
          label: "بعداً",
          onClick: () => {},
        },
      });
    };

    const onControllerChange = () => {
      // Only reload when the user explicitly accepted an update. First-install
      // claim (or a dev/test unregister) never triggers a refresh.
      if (awaitingControllerChange) {
        awaitingControllerChange = false;
        window.location.reload();
      }
    };

    const register = async () => {
      try {
        const registration = await navigator.serviceWorker.register(pwaConfig.serviceWorkerPath, {
          scope: pwaConfig.scope,
        });

        if (disposed) return;

        if (registration.waiting && navigator.serviceWorker.controller) {
          promptUpdate(registration.waiting);
        }

        registration.addEventListener("updatefound", () => {
          const installing = registration.installing;
          if (!installing) return;

          installing.addEventListener("statechange", () => {
            if (installing.state === "installed" && navigator.serviceWorker.controller) {
              promptUpdate(installing);
            }
          });
        });
      } catch {
        // Registration failures are non-fatal; the app keeps working online.
      }
    };

    navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);
    register();

    return () => {
      disposed = true;
      navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
    };
  }, []);

  // Online/offline toast (panel only).
  useEffect(() => {
    if (!online) {
      wasOffline.current = true;
      toast.warning("اتصال اینترنت قطع شد", {
        id: "network-status",
        description: "برخی امکانات تا برقراری اتصال در دسترس نیست.",
        duration: Number.POSITIVE_INFINITY,
      });
      return;
    }

    if (wasOffline.current) {
      wasOffline.current = false;
      toast.success("اتصال اینترنت برقرار شد", {
        id: "network-status",
        duration: 4000,
      });
    }
  }, [online]);

  return null;
}
