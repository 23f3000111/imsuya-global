"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

/**
 * The visitor's hand, in the scene's own units.
 *
 * It listens on the section around the canvas, not on the canvas, so the words
 * and buttons under the objects keep working. Each scene tells it what can be
 * grabbed; it answers where the pointer is, how fast it is moving, and what it
 * is holding.
 */
export type Grip = {
  id: number;
  x: number;
  y: number;
  z: number;
  /** Half the width and height that counts as touching it. */
  rx: number;
  ry: number;
};

export type Hand = {
  /** On the wall side of things: the pointer on the z = 0 plane. */
  x: number;
  y: number;
  vx: number;
  vy: number;
  inside: boolean;
  /** What is being held, and where it should be. */
  held: number | null;
  hx: number;
  hy: number;
  over: number | null;
  mouse: boolean;
};

const CLICK_PX = 7;
const CLICK_MS = 350;

export function useHand({
  host,
  grips,
  onPick,
  onGrab,
  onLetGo,
}: {
  host: RefObject<HTMLElement | null>;
  /** Called as the pointer moves: where everything is right now. */
  grips: () => Grip[];
  /** A press that didn't turn into a pull. */
  onPick?: (id: number) => void;
  onGrab?: (id: number) => void;
  onLetGo?: (id: number) => void;
}) {
  const camera = useThree((s) => s.camera);
  const gl = useThree((s) => s.gl);
  const hand = useRef<Hand>({
    x: 0, y: 0, vx: 0, vy: 0, inside: false, held: null, hx: 0, hy: 0, over: null, mouse: false,
  });
  const live = useRef({ grips, onPick, onGrab, onLetGo });

  useEffect(() => {
    live.current = { grips, onPick, onGrab, onLetGo };
  });

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const h = hand.current;
    const ray = new THREE.Vector3();
    let last = 0;
    let down: { x: number; y: number; t: number; pointer: number; dx: number; dy: number; z: number } | null = null;

    /** The pointer on a plane facing the camera, `z` in front of the wall. */
    const at = (e: PointerEvent, z: number) => {
      const r = gl.domElement.getBoundingClientRect();
      ray
        .set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1, 0.5)
        .unproject(camera)
        .sub(camera.position)
        .normalize();
      const t = (z - camera.position.z) / ray.z;
      return { x: camera.position.x + ray.x * t, y: camera.position.y + ray.y * t };
    };

    const find = (e: PointerEvent): Grip | null => {
      let best: Grip | null = null;
      for (const g of live.current.grips()) {
        const p = at(e, g.z);
        const reach = e.pointerType === "touch" ? 1.25 : 1.04;
        if (Math.abs(p.x - g.x) < g.rx * reach && Math.abs(p.y - g.y) < g.ry * reach && (!best || g.z > best.z)) best = g;
      }
      return best;
    };

    const control = (e: PointerEvent) =>
      Boolean((e.target as HTMLElement | null)?.closest?.("a, button, input, textarea, select, label"));

    const show = (state: "over" | "held" | null) => {
      if (state) el.dataset.grab = state;
      else delete el.dataset.grab;
    };

    const move = (e: PointerEvent) => {
      const now = performance.now();
      const p = at(e, 0);
      const dt = Math.max(8, now - last) / 1000;
      if (h.inside && now - last < 120) {
        h.vx = THREE.MathUtils.lerp(h.vx, (p.x - h.x) / dt, 0.5);
        h.vy = THREE.MathUtils.lerp(h.vy, (p.y - h.y) / dt, 0.5);
      }
      last = now;
      h.x = p.x;
      h.y = p.y;
      h.inside = true;
      h.mouse = e.pointerType === "mouse";

      if (down && e.pointerId === down.pointer) {
        const q = at(e, down.z);
        h.hx = q.x + down.dx;
        h.hy = q.y + down.dy;
        return;
      }
      if (h.mouse) {
        const g = control(e) ? null : find(e);
        h.over = g ? g.id : null;
        show(g ? "over" : null);
      }
    };

    const press = (e: PointerEvent) => {
      if (e.button !== 0 || control(e)) return;
      const g = find(e);
      if (!g) {
        // A near miss on the empty part of the page shouldn't sweep up the
        // words next to it. Pressing on the words still selects them.
        const t = e.target as HTMLElement;
        if (e.pointerType === "mouse" && (t === el || t.getAttribute("aria-hidden") === "true")) {
          e.preventDefault();
          (document.activeElement as HTMLElement | null)?.blur?.();
        }
        return;
      }
      const p = at(e, g.z);
      down = { x: e.clientX, y: e.clientY, t: performance.now(), pointer: e.pointerId, dx: g.x - p.x, dy: g.y - p.y, z: g.z };
      h.held = g.id;
      h.hx = g.x;
      h.hy = g.y;
      show("held");
      // A mouse drag would otherwise select the headline behind the object.
      if (e.pointerType === "mouse") e.preventDefault();
      live.current.onGrab?.(g.id);
    };

    const release = (e: PointerEvent) => {
      if (!down || e.pointerId !== down.pointer) return;
      const id = h.held;
      const still = Math.hypot(e.clientX - down.x, e.clientY - down.y) < CLICK_PX && performance.now() - down.t < CLICK_MS;
      down = null;
      h.held = null;
      show(null);
      if (id === null) return;
      live.current.onLetGo?.(id);
      if (still && e.type === "pointerup") live.current.onPick?.(id);
    };

    const leave = () => {
      h.inside = false;
      h.over = null;
      if (!down) show(null);
    };

    el.addEventListener("pointermove", move, { passive: true });
    el.addEventListener("pointerdown", press);
    el.addEventListener("pointerleave", leave);
    window.addEventListener("pointermove", pulled, { passive: true });
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);

    /** Keeps the pull going when the pointer leaves the section mid-throw. */
    function pulled(e: PointerEvent) {
      if (down && e.pointerId === down.pointer && !el!.contains(e.target as Node)) move(e);
    }

    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", press);
      el.removeEventListener("pointerleave", leave);
      window.removeEventListener("pointermove", pulled);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      show(null);
    };
  }, [camera, gl, host]);

  return hand;
}

/** Call once a frame: the hand's speed fades when it stops moving. */
export function restHand(hand: Hand, dt: number) {
  const keep = Math.pow(0.001, dt);
  hand.vx *= keep;
  hand.vy *= keep;
}
