"use client";

import { useEffect, useMemo, useRef, type MutableRefObject, type ReactNode, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { restHand, useHand, type Grip } from "../kit/useHand";
import { Stage } from "../kit/Stage";
import { useSpot } from "../kit/useSpot";
import { Orb, type OrbTone } from "../objects/Orb";

/*
 * A voice in a room: the orb, with instrument rings turning round it if asked.
 * Used for Yara, who isn't out yet, and for the assistants on the home page.
 */

const ring = (radius: number, arc: number, start: number, thick: number) => new THREE.RingGeometry(radius, radius + thick, 160, 1, start, arc);

function ticks(radius: number, count: number, len: number) {
  const pos: number[] = [];
  const index: number[] = [];
  const w = 0.006;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const l = i % 6 === 0 ? len * 1.9 : len;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const n = pos.length / 3;
    const corners = [
      [radius, -w],
      [radius, w],
      [radius + l, w],
      [radius + l, -w],
    ];
    for (const [r, o] of corners) pos.push(c * r - s * o, s * r + c * o, 0);
    index.push(n, n + 1, n + 2, n, n + 2, n + 3);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(index);
  return g;
}

const RINGS: { color: string; opacity: number; spin: number; shape: () => THREE.BufferGeometry }[] = [
  { color: "#ffffff", opacity: 0.5, spin: 0.16, shape: () => ring(1.2, Math.PI * 1.35, 0.4, 0.012) },
  { color: "#f04e23", opacity: 1, spin: -0.3, shape: () => ring(1.34, Math.PI * 0.5, 2.6, 0.034) },
  { color: "#ffffff", opacity: 0.42, spin: 0.05, shape: () => ticks(1.46, 120, 0.035) },
  { color: "#ffffff", opacity: 0.28, spin: -0.11, shape: () => ring(1.62, Math.PI * 1.75, 1.2, 0.006) },
  { color: "#f04e23", opacity: 1, spin: 0.42, shape: () => ring(1.62, 0.32, 4.4, 0.05) },
];

function Voice({
  host,
  spot,
  tone,
  level,
  rings,
  still,
  onTap,
}: {
  host: RefObject<HTMLElement | null>;
  spot: RefObject<HTMLElement | null>;
  tone: OrbTone;
  level: MutableRefObject<number>;
  rings: boolean;
  still: boolean;
  onTap?: () => void;
}) {
  const place = useSpot(host, spot);
  const body = useRef<THREE.Group>(null);
  const halo = useRef<(THREE.Mesh | null)[]>([]);
  const at = useRef({ x: 0, y: 0, vx: 0, vy: 0, set: false });
  const grip = useRef<Grip[]>([]);

  const made = useMemo(
    () =>
      RINGS.map((r) => ({
        geometry: r.shape(),
        material: new THREE.MeshBasicMaterial({
          color: r.color,
          transparent: true,
          opacity: r.opacity,
          side: THREE.DoubleSide,
          toneMapped: false,
          depthWrite: false,
        }),
      })),
    []
  );
  useEffect(
    () => () =>
      made.forEach((m) => {
        m.geometry.dispose();
        m.material.dispose();
      }),
    [made]
  );

  const hand = useHand({
    host,
    grips: () => grip.current,
    onPick: () => onTap?.(),
    onLetGo: () => {
      at.current.vx = THREE.MathUtils.clamp(hand.current.vx, -26, 26);
      at.current.vy = THREE.MathUtils.clamp(hand.current.vy, -26, 26);
    },
  });

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 1 / 24);
    const p = place.current;
    const g = body.current;
    if (!g || !p.ready) return;
    const t = clock.elapsedTime;
    const h = hand.current;
    const a = at.current;
    const s = Math.min(p.w, p.h) / 2 / (rings ? 1.78 : 1.16);
    const home = p.y + (still ? 0 : Math.sin(t * 0.9) * 0.07);
    if (!a.set) {
      a.set = true;
      a.x = p.x;
      a.y = home;
    }
    if (h.held === 0) {
      a.vx = (h.hx - a.x) * 14;
      a.vy = (h.hy - a.y) * 14;
    } else {
      a.vx += ((p.x - a.x) * 34 - a.vx * 4.4) * dt;
      a.vy += ((home - a.y) * 34 - a.vy * 4.4) * dt;
    }
    a.x += a.vx * dt;
    a.y += a.vy * dt;
    g.position.set(a.x, a.y, 0);
    g.scale.setScalar(s * (1 + level.current * 0.03));
    if (!still) {
      halo.current.forEach((m, i) => {
        if (m) m.rotation.z += dt * RINGS[i].spin * (1 + level.current * 5);
      });
    }
    grip.current = [{ id: 0, x: a.x, y: a.y, z: 0, rx: s, ry: s }];
    restHand(h, dt);
  });

  return (
    <group ref={body}>
      <Orb tone={tone} level={level} />
      {rings &&
        made.map((m, i) => (
          <mesh
            key={i}
            ref={(el) => {
              halo.current[i] = el;
            }}
            geometry={m.geometry}
            material={m.material}
            position-z={-0.2}
          />
        ))}
    </group>
  );
}

export function Presence(props: {
  host: RefObject<HTMLElement | null>;
  spot: RefObject<HTMLElement | null>;
  tone: OrbTone;
  level: MutableRefObject<number>;
  rings?: boolean;
  still: boolean;
  onTap?: () => void;
  /** On a white ground it throws a shadow. */
  wall?: boolean;
  fallback?: ReactNode;
}) {
  const { fallback, wall = false, rings = false, ...rest } = props;
  return (
    <Stage fallback={fallback} wall={wall} ground={wall ? "light" : "dark"}>
      <Voice {...rest} rings={rings} />
    </Stage>
  );
}
