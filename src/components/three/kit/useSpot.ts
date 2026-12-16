"use client";

import { useEffect, useRef, type RefObject } from "react";
import { VIEW } from "./Stage";

export type Spot = { x: number; y: number; w: number; h: number; ready: boolean };

/**
 * Where an object goes is decided by the page, not by the scene: an empty
 * element in the layout marks the spot, and this keeps its place and size in
 * the scene's own units as the layout changes.
 */
export function useSpot(host: RefObject<HTMLElement | null>, spot: RefObject<HTMLElement | null>) {
  const place = useRef<Spot>({ x: 0, y: 0, w: VIEW, h: VIEW, ready: false });

  useEffect(() => {
    const a = host.current;
    const b = spot.current;
    if (!a || !b) return;
    const measure = () => {
      const A = a.getBoundingClientRect();
      const B = b.getBoundingClientRect();
      if (!A.height) return;
      const k = VIEW / A.height;
      place.current = {
        x: (B.left + B.width / 2 - A.left - A.width / 2) * k,
        y: -(B.top + B.height / 2 - A.top - A.height / 2) * k,
        w: B.width * k,
        h: B.height * k,
        ready: true,
      };
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(a);
    ro.observe(b);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [host, spot]);

  return place;
}
