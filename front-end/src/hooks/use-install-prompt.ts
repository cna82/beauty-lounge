"use client";

import { useSyncExternalStore } from "react";
import { pwaConfig } from "@/config/pwa";
import {
  installPromptDismissedUntil,
  isIosSafari,
  isStandaloneMode,
  type BeforeInstallPromptEventLike,
} from "@/lib/pwa";

export type InstallPromptSnapshot = {
  /** False during SSR / before the browser environment is known. */
  ready: boolean;
  /** Timestamp captured when the snapshot was last refreshed. */
  now: number;
  standalone: boolean;
  ios: boolean;
  dismissedUntil: number;
  canInstall: boolean;
  promptEvent: BeforeInstallPromptEventLike | null;
};

const SERVER_SNAPSHOT: InstallPromptSnapshot = {
  ready: false,
  now: 0,
  standalone: false,
  ios: false,
  dismissedUntil: 0,
  canInstall: false,
  promptEvent: null,
};

let initialized = false;
let promptEvent: BeforeInstallPromptEventLike | null = null;
let cachedSnapshot: InstallPromptSnapshot | null = null;
const listeners = new Set<() => void>();

function readDismissedUntil(): number {
  try {
    return Number(window.localStorage.getItem(pwaConfig.installDismissStorageKey) ?? 0);
  } catch {
    return 0;
  }
}

function writeDismissedUntil(value: number): void {
  try {
    window.localStorage.setItem(pwaConfig.installDismissStorageKey, String(value));
  } catch {
    // Private mode / blocked storage: the prompt just reappears next visit.
  }
}

function computeSnapshot(): InstallPromptSnapshot {
  const standalone = isStandaloneMode({
    displayModeStandalone: window.matchMedia("(display-mode: standalone)").matches,
    iosStandalone: Boolean((navigator as Navigator & { standalone?: boolean }).standalone),
  });
  const ios = isIosSafari({
    userAgent: navigator.userAgent,
    platform: navigator.platform,
    maxTouchPoints: navigator.maxTouchPoints,
  });

  return {
    ready: true,
    now: Date.now(),
    standalone,
    ios,
    dismissedUntil: readDismissedUntil(),
    canInstall: Boolean(promptEvent) || ios,
    promptEvent,
  };
}

function notify(): void {
  cachedSnapshot = null;
  listeners.forEach((listener) => listener());
}

function ensureInitialized(): void {
  if (initialized || typeof window === "undefined") return;
  initialized = true;

  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    promptEvent = event as BeforeInstallPromptEventLike;
    notify();
  });

  window.addEventListener("appinstalled", () => {
    promptEvent = null;
    writeDismissedUntil(installPromptDismissedUntil(Date.now(), 3650));
    notify();
  });

  const displayMode = window.matchMedia("(display-mode: standalone)");
  displayMode.addEventListener?.("change", notify);
  window.addEventListener("storage", notify);
}

function getSnapshot(): InstallPromptSnapshot {
  if (!cachedSnapshot) {
    cachedSnapshot = computeSnapshot();
  }

  return cachedSnapshot;
}

function getServerSnapshot(): InstallPromptSnapshot {
  return SERVER_SNAPSHOT;
}

function subscribe(listener: () => void): () => void {
  ensureInitialized();
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
}

/** Hide the card for `days` and remember it across visits. */
export function dismissInstallPrompt(days: number): void {
  writeDismissedUntil(installPromptDismissedUntil(Date.now(), days));
  notify();
}

/** Clear the captured event after the user declines or installs. */
export function clearInstallPromptEvent(): void {
  promptEvent = null;
  notify();
}

/** Called after the browser accepted the install prompt. */
export function markAppInstalled(): void {
  promptEvent = null;
  writeDismissedUntil(installPromptDismissedUntil(Date.now(), 3650));
  notify();
}

export function useInstallPromptSnapshot(): InstallPromptSnapshot {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

// Start listening as soon as the client bundle evaluates, so a
// `beforeinstallprompt` fired during hydration is not missed.
if (typeof window !== "undefined") {
  ensureInitialized();
}
