"use client";

import { useCallback, useSyncExternalStore } from "react";

const COLLAPSE_KEY = "bl:sidebar-collapsed";
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

function getSnapshot(): boolean {
  try {
    return window.localStorage.getItem(COLLAPSE_KEY) === "1";
  } catch {
    return false;
  }
}

function getServerSnapshot(): boolean {
  return false;
}

/**
 * Persisted sidebar collapse state. Implemented with `useSyncExternalStore`
 * so the value is read from localStorage without a setState-in-effect and
 * stays in sync across tabs.
 */
export function useSidebarCollapsed(): [boolean, (next: boolean) => void] {
  const collapsed = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setCollapsed = useCallback((next: boolean) => {
    try {
      if (next) window.localStorage.setItem(COLLAPSE_KEY, "1");
      else window.localStorage.removeItem(COLLAPSE_KEY);
    } catch {
      /* storage unavailable */
    }
    emit();
  }, []);

  return [collapsed, setCollapsed];
}
