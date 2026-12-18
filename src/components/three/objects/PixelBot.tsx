"use client";

import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

/*
 * The assistants' face, built from the same squares as the logo: a rounded
 * head with a screen, eyes that follow you and blink, and a mouth that turns
 * into a voice meter when she speaks. Loose squares circle her and every so
 * often drift off, like the squares leaving the G.
 *
 * Two units wide, with its middle at the origin.
 */

export type BotTone = "night" | "ember" | "pearl";
export type BotMood = { happy: number; dizzy: number };

const COLS = 15;
const ROWS = 13;
export const BOT_CELL = 2 / COLS;

/** Frame, screen, the lit face, and the loose squares. Paint values, so the studio light lands them on brand. */
const TONES: Record<BotTone, [string, string, string, string]> = {
  pearl: ["#f3f6fb", "#04162f", "#ff5a24", "#ef3c00"],
  ember: ["#ef3c00", "#04162f", "#ffffff", "#f3f6fb"],
  night: ["#173a68", "#020a16", "#ff5a24", "#ef3c00"],
};

const near = (c: number, r: number, x0: number, x1: number, y0: number, y1: number) =>
  Math.hypot(c - THREE.MathUtils.clamp(c, x0, x1), r - THREE.MathUtils.clamp(r, y0, y1));

type Part = { c: number; r: number; kind: "frame" | "screen" | "ear" | "stalk" };

/** The head, worked out once. */
const HEAD: Part[] = (() => {
  const out: Part[] = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (near(c, r, 3, 11, 3, 9) > 3.15) continue;
      out.push({ c, r, kind: near(c, r, 4, 10, 4, 8) <= 2.15 ? "screen" : "frame" });
    }
  }
  for (const r of [5, 6, 7]) out.push({ c: -1, r, kind: "ear" }, { c: COLS, r, kind: "ear" });
  out.push({ c: 7, r: ROWS, kind: "stalk" });
  return out;
})();

const at = (c: number, r: number) => [(c - (COLS - 1) / 2) * BOT_CELL, (r - (ROWS - 1) / 2) * BOT_CELL] as const;

const hashed = (n: number) => {
  const x = Math.sin(n * 78.233 + 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

const m4 = new THREE.Matrix4();
const q = new THREE.Quaternion();
const e = new THREE.Euler();
const v = new THREE.Vector3();
const s = new THREE.Vector3();

export function PixelBot({
  tone = "night",
  toneRef,
  level,
  look,
  mood,
  extra = 0,
  still = false,
}: {
  tone?: BotTone;
  /** For a scene that decides the moment of the change itself. */
  toneRef?: MutableRefObject<BotTone>;
  /** How loudly she is speaking, 0 to 1. */
  level?: MutableRefObject<number>;
  /** Where to look, -1 to 1 each way. */
  look?: MutableRefObject<{ x: number; y: number }>;
  mood?: MutableRefObject<BotMood>;
  /** More loose squares around her. */
  extra?: number;
  still?: boolean;
}) {
  const head = useRef<THREE.Group>(null);
  const body = useRef<THREE.InstancedMesh>(null);
  const lit = useRef<THREE.InstancedMesh>(null);
  const loose = 14 + extra;
  const bodyCount = HEAD.length + loose;
  const LIT = 44;

  const geometry = useMemo(() => new RoundedBoxGeometry(1, 1, 1, 2, 0.14), []);
  const paint = useMemo(
    () => new THREE.MeshPhysicalMaterial({ roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.22, envMapIntensity: 0.75, specularIntensity: 0.45 }),
    []
  );
  const glow = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false }), []);
  useEffect(
    () => () => {
      geometry.dispose();
      paint.dispose();
      glow.dispose();
    },
    [geometry, paint, glow]
  );

  const colors = useRef({ from: TONES[tone].map((c) => new THREE.Color(c)), want: TONES[tone].map((c) => new THREE.Color(c)), tone, swap: 1 });
  const face = useRef({ blink: 0, next: 2.5, eyes: { x: 0, y: 0 } });

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 1 / 20);
    const t = still ? 0 : clock.elapsedTime;
    const b = body.current;
    const l = lit.current;
    const g = head.current;
    if (!b || !l || !g) return;

    // A new tone arrives square by square, never as a blend of the two.
    const want = toneRef ? toneRef.current : tone;
    const col = colors.current;
    if (col.tone !== want) {
      col.tone = want;
      col.want.forEach((c, i) => col.from[i].copy(c));
      TONES[want].forEach((c, i) => col.want[i].set(c));
      col.swap = still ? 1 : 0;
    }
    col.swap = Math.min(1, col.swap + dt / 0.4);
    const pick = (i: number, n: number) => (hashed(n) < col.swap ? col.want[i] : col.from[i]);

    const lv = level?.current ?? 0;
    const lk = look?.current ?? { x: 0, y: 0 };
    const md = mood?.current;
    if (md) {
      md.happy = Math.max(0, md.happy - dt);
      md.dizzy = Math.max(0, md.dizzy - dt);
    }

    // She turns her head toward you.
    const sway = still ? 0 : Math.sin(t * 0.7) * 0.05;
    g.rotation.y += (lk.x * 0.5 + sway - g.rotation.y) * (1 - Math.pow(0.02, dt));
    g.rotation.x += (-lk.y * 0.32 - g.rotation.x) * (1 - Math.pow(0.02, dt));
    g.scale.setScalar(1 + (still ? 0 : Math.sin(t * 1.6) * 0.012) + lv * 0.02);

    // The head.
    let n = 0;
    for (const p of HEAD) {
      const [x, y] = at(p.c, p.r);
      const z = p.kind === "screen" ? -0.42 * BOT_CELL : p.kind === "ear" ? -0.25 * BOT_CELL : 0;
      const size = p.kind === "stalk" ? 0.55 : p.kind === "ear" ? 0.8 : 0.9;
      m4.compose(v.set(x, y, z), q.identity(), s.setScalar(BOT_CELL * size));
      b.setMatrixAt(n, m4);
      b.setColorAt(n, pick(p.kind === "screen" ? 1 : 0, n));
      n++;
    }
    // Loose squares on their rounds, sometimes wandering off and back.
    for (let i = 0; i < loose; i++) {
      const seed = i * 2.399;
      const dir = i % 2 ? 1 : -1;
      const a = seed + t * (0.22 + (i % 5) * 0.07) * dir;
      const wander = still ? 0 : Math.pow(Math.max(0, Math.sin(t * 0.31 + seed * 3.1)), 10) * 1.5;
      const r = 1.3 + (i % 4) * 0.16 + wander + lv * 0.25;
      v.set(Math.cos(a) * r * 1.08, Math.sin(a) * r * 0.82, Math.sin(a * 2 + seed) * 0.45);
      e.set(t * 0.6 + seed, t * 0.4 + seed, 0);
      m4.compose(v, q.setFromEuler(e), s.setScalar(BOT_CELL * (0.45 + (i % 3) * 0.12) * (1 - wander * 0.25)));
      b.setMatrixAt(n, m4);
      b.setColorAt(n, pick(i % 3 === 0 ? 0 : 3, n));
      n++;
    }
    b.count = n;
    b.instanceMatrix.needsUpdate = true;
    if (b.instanceColor) b.instanceColor.needsUpdate = true;

    // The face, lit square by square.
    const f = face.current;
    if (!still) {
      f.next -= dt;
      if (f.next <= 0) {
        f.blink = 0.13;
        f.next = 2.2 + Math.random() * 3.5;
      }
      f.blink = Math.max(0, f.blink - dt);
    }
    f.eyes.x += (THREE.MathUtils.clamp(Math.round(lk.x * 1.6), -1, 1) - f.eyes.x) * 0.25;
    f.eyes.y += (THREE.MathUtils.clamp(Math.round(lk.y * 1.6), -1, 1) - f.eyes.y) * 0.25;
    const ox = Math.round(f.eyes.x);
    const oy = Math.round(f.eyes.y);
    const cells: [number, number][] = [];
    for (const c0 of [4, 9]) {
      if (md && md.dizzy > 0) {
        const cc = c0 + (c0 === 4 ? 0 : 1);
        cells.push([cc - 1, 6], [cc + 1, 6], [cc, 7], [cc - 1, 8], [cc + 1, 8]);
      } else if (md && md.happy > 0) {
        cells.push([c0 - 1, 7], [c0, 8], [c0 + 1, 8], [c0 + 2, 7]);
      } else if (f.blink > 0) {
        cells.push([c0 + ox, 7 + oy], [c0 + 1 + ox, 7 + oy]);
      } else {
        for (let r = 6; r <= 8; r++) cells.push([c0 + ox, r + oy], [c0 + 1 + ox, r + oy]);
      }
    }
    if (lv > 0.06 && !still) {
      // Talking: the mouth is a meter.
      for (let c = 4; c <= 10; c++) {
        const mid = 1 - Math.abs(c - 7) / 4;
        const wob = 0.55 + 0.45 * Math.sin(t * 17 + c * 1.9) * Math.sin(t * 7.3 + c);
        const hgt = THREE.MathUtils.clamp(Math.round(lv * 3.4 * (0.45 + mid * 0.55) * (0.6 + wob * 0.6)), 1, 3);
        for (let r = 0; r < hgt; r++) cells.push([c, 3 + r]);
      }
    } else if (md && md.dizzy > 0) {
      cells.push([5, 3], [6, 4], [7, 3], [8, 4], [9, 3]);
    } else {
      cells.push([5, 4], [6, 3], [7, 3], [8, 3], [9, 4]);
    }
    let j = 0;
    for (const [c, r] of cells) {
      if (j >= LIT - 1) break;
      const [x, y] = at(c, r);
      m4.compose(v.set(x, y, 0.06 * BOT_CELL), q.identity(), s.setScalar(BOT_CELL * 0.84));
      l.setMatrixAt(j, m4);
      l.setColorAt(j, pick(2, j + 300));
      j++;
    }
    // The antenna's light, pulsing gently, and brighter when she speaks.
    const [ax, ay] = at(7, ROWS + 1);
    const on = still || lv > 0.06 || Math.sin(t * 2.4) > -0.35;
    m4.compose(v.set(ax, ay, 0), q.identity(), s.setScalar(on ? BOT_CELL * 0.9 : BOT_CELL * 0.5));
    l.setMatrixAt(j, m4);
    l.setColorAt(j, pick(on ? 3 : 0, j + 300));
    j++;
    l.count = j;
    l.instanceMatrix.needsUpdate = true;
    if (l.instanceColor) l.instanceColor.needsUpdate = true;
  });

  return (
    <group ref={head}>
      {/* The colour buffers exist from the start, so the paints are prepared with them. */}
      <instancedMesh ref={body} args={[geometry, paint, bodyCount]} castShadow frustumCulled={false}>
        <instancedBufferAttribute attach="instanceColor" args={[new Float32Array(bodyCount * 3), 3]} />
      </instancedMesh>
      <instancedMesh ref={lit} args={[geometry, glow, LIT]} frustumCulled={false}>
        <instancedBufferAttribute attach="instanceColor" args={[new Float32Array(LIT * 3), 3]} />
      </instancedMesh>
    </group>
  );
}
