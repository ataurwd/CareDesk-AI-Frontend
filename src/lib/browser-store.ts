"use client";

import { useCallback, useSyncExternalStore } from "react";

type StorageKind = "local" | "session";

const listeners = new Set<() => void>();

function storage(kind: StorageKind): Storage {
  return kind === "local" ? window.localStorage : window.sessionStorage;
}

function subscribe(callback: () => void) {
  listeners.add(callback);
  window.addEventListener("storage", callback);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", callback);
  };
}

export function writeStored(kind: StorageKind, key: string, value: string | null) {
  try {
    if (value === null) storage(kind).removeItem(key);
    else storage(kind).setItem(key, value);
  } catch {
    // storage can be unavailable (private mode / quota); keep working in memory
  }
  listeners.forEach((listener) => listener());
}

/**
 * A localStorage/sessionStorage value as React state. Hydration-safe: the server (and the
 * first client render) see `null`, then the stored value.
 */
export function useStoredValue(kind: StorageKind, key: string) {
  const value = useSyncExternalStore(
    subscribe,
    () => {
      try {
        return storage(kind).getItem(key);
      } catch {
        return null;
      }
    },
    () => null,
  );
  const setValue = useCallback((next: string | null) => writeStored(kind, key, next), [kind, key]);
  return [value, setValue] as const;
}

/** true once running in the browser after hydration (false during SSR/prerender). */
export function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}
