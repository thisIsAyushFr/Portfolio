"use client";

import { useCallback, useSyncExternalStore } from "react";

/** Media queries shared across components. Match the Tailwind breakpoints. */
export const MQ = {
  md: "(min-width: 48rem)",
  lg: "(min-width: 64rem)",
  xl: "(min-width: 80rem)",
  /** Phones and tablets: the main input can't hover. */
  touch: "(hover: none), (pointer: coarse)",
} as const;

/**
 * Whether a media query matches. False during server rendering and the first
 * client render, so only use it for things that may change after hydration
 * (animation variants, scroll tracking), never for markup that must match.
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", onChange);
      return () => list.removeEventListener("change", onChange);
    },
    [query]
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false
  );
}
