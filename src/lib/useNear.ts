"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * True from the moment something is about to scroll into view. A 3D scene
 * further down the page costs nothing until then.
 */
export function useNear(ref: RefObject<HTMLElement | null>, margin = "60%") {
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: `${margin} 0px` });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, near, margin]);

  return near;
}
