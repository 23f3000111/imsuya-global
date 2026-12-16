"use client";

import { useSyncExternalStore } from "react";

/**
 * Whether things should hold still. True when the visitor's device asks for
 * less motion, or when they press the pause button on the page. The choice is
 * kept for the visit, so it carries from page to page.
 */
const KEY = "imsuya-still";
const listeners = new Set<() => void>();
let paused: boolean | null = null;

function read(): boolean {
  if (paused === null) {
    try {
      paused = sessionStorage.getItem(KEY) === "1";
    } catch {
      paused = false;
    }
  }
  return paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function setPaused(value: boolean) {
  paused = value;
  try {
    sessionStorage.setItem(KEY, value ? "1" : "0");
  } catch {}
  listeners.forEach((run) => run());
}

function subscribe(run: () => void) {
  listeners.add(run);
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", run);
  return () => {
    listeners.delete(run);
    query.removeEventListener("change", run);
  };
}

export const useStill = () => useSyncExternalStore(subscribe, read, () => false);
