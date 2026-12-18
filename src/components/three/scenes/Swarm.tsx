"use client";

import { useEffect, useMemo, useRef, type MutableRefObject, type ReactNode, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { restHand, useHand, type Grip } from "../kit/useHand";
import { Stage, VIEW } from "../kit/Stage";
import { useSpot } from "../kit/useSpot";
import { PAINT, SHAPE_BOX, hash, shape, type ShapeId } from "../kit/pixelArt";

/*
 * The home page's sculpture: the logo's idea at full size. Hundreds of solid
 * squares that gather into whatever the headline is naming, a website, an
 * assistant, an app, the mark itself, and keep breaking away from its right
 * edge the way the squares break away from the G. Squares nobody needs float
 * across the page. Move through them and they scatter; click and they burst.
 */

const LOOSE = 90;

type Px = {
  x: number; y: number; z: number;
  vx: number; vy: number; vz: number;
  rx: number; ry: number; rz: number;
  /** Which cell of the shape it belongs to, or -1 while it floats free. */
  slot: number;
  /** Seconds before it sets off for its cell. */
  wait: number;
  /** Seconds left breaking away, and which way it drifts. */
  away: number; ax: number; ay: number;
  /** Seconds left with the spring let go, after a burst. */
  loose: number;
  /** Not needed by this shape: flying off the page, or waiting off it. */
  leaving: boolean;
  park: boolean;
  s: number;
  col: THREE.Color;
  want: THREE.Color;
  seed: number;
};

const m4 = new THREE.Matrix4();
const q = new THREE.Quaternion();
const e = new THREE.Euler();
const v = new THREE.Vector3();
const sc = new THREE.Vector3();

function Squares({
  host,
  spot,
  shapes,
  active,
  ready,
  still,
}: {
  host: RefObject<HTMLElement | null>;
  spot: RefObject<HTMLElement | null>;
  shapes: ShapeId[];
  active: MutableRefObject<ShapeId>;
  ready: boolean;
  still: boolean;
}) {
  const place = useSpot(host, spot);
  const size = useThree((s) => s.size);
  const mesh = useRef<THREE.InstancedMesh>(null);
  const grip = useRef<Grip[]>([]);

  const cells = useMemo(() => Object.fromEntries(shapes.map((id) => [id, shape(id)])) as Record<ShapeId, ReturnType<typeof shape>>, [shapes]);
  const count = useMemo(() => Math.max(...shapes.map((id) => cells[id].length)) + LOOSE, [cells, shapes]);

  const geometry = useMemo(() => new RoundedBoxGeometry(1, 1, 1, 2, 0.12), []);
  const material = useMemo(
    () => new THREE.MeshPhysicalMaterial({ roughness: 0.46, clearcoat: 0.35, clearcoatRoughness: 0.25, envMapIntensity: 0.7, specularIntensity: 0.4 }),
    []
  );
  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material]
  );

  const px = useRef<Px[]>([]);
  const state = useRef({ shown: null as ShapeId | null, burst: 0, shed: 0, t0: 0 });

  const view = () => {
    const w = (size.width / Math.max(1, size.height)) * VIEW;
    return { w, h: VIEW };
  };

  /** Somewhere a free square can float, off the left of the page if it is to come in. */
  const drift = (p: Px, fresh: boolean) => {
    const { w, h } = view();
    p.x = fresh ? -w / 2 - 0.6 - hash(p.seed + 1) * 2 : (hash(p.seed + 2) - 0.5) * w;
    p.y = (hash(p.seed + 3) - 0.35) * h * 0.8;
    p.z = (hash(p.seed + 4) - 0.4) * 2.4;
    p.vx = 0.22 + hash(p.seed + 5) * 0.4;
    p.vy = 0.04 + hash(p.seed + 6) * 0.16;
    p.vz = 0;
  };

  if (!px.current.length) {
    px.current = Array.from({ length: count }, (_, i) => {
      const p: Px = {
        x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, rz: 0,
        slot: -1, wait: 0, away: 0, ax: 0, ay: 0, loose: 0, s: 0.6, leaving: false, park: i >= LOOSE,
        col: PAINT[(["navy", "orange", "white"] as const)[i % 3]].clone(),
        want: PAINT.navy.clone(),
        seed: i * 7.31,
      };
      p.want.copy(p.col);
      return p;
    });
  }

  /** Send every square to a cell of the shape, or set it free. */
  const gather = (id: ShapeId, instant: boolean) => {
    const target = cells[id];
    const all = px.current;
    const pl = place.current;
    const turn = Math.random() * Math.PI * 2;
    const angle = (x: number, y: number) => (Math.atan2(y, x) + turn + Math.PI * 4) % (Math.PI * 2);
    // Paired by the way round the middle they lie, so the move swirls
    // instead of criss-crossing.
    const order = all.map((_, i) => i).sort((a, b) => angle(all[a].x - pl.x, all[a].y - pl.y) - angle(all[b].x - pl.x, all[b].y - pl.y));
    const slots = target.map((_, i) => i).sort((a, b) => angle(target[a].x, target[a].y) - angle(target[b].x, target[b].y));
    const taken = new Set<number>();
    slots.forEach((slot, j) => {
      const i = order[Math.floor((j * all.length) / slots.length)];
      taken.add(i);
      const p = all[i];
      if (p.park && !instant) {
        // Waiting off the page: it comes in from the right.
        const { w, h } = view();
        p.x = w / 2 + 1 + hash(p.seed + 21) * 3;
        p.y = (hash(p.seed + 22) - 0.5) * h;
        p.vx = p.vy = p.vz = 0;
      }
      p.park = false;
      p.leaving = false;
      p.slot = slot;
      p.away = 0;
      p.loose = 0;
      const c = target[slot];
      p.wait = instant ? 0 : (c.x / SHAPE_BOX.cols + 0.5) * 0.55 + hash(p.seed + slot) * 0.3;
      p.want.copy(PAINT[c.ink]);
      if (instant) p.col.copy(p.want);
    });
    // Only a handful stay to drift about; the rest fly off the page and wait.
    let drifting = all.filter((p, i) => !taken.has(i) && p.slot < 0 && !p.park && !p.leaving).length;
    all.forEach((p, i) => {
      if (taken.has(i)) return;
      if (p.slot >= 0 || p.leaving) {
        if (drifting < LOOSE) drifting++;
        else p.leaving = true;
      }
      if (p.slot >= 0 && !instant) {
        // Let go: it floats off the way the squares leave the G.
        p.vx += 0.6 + hash(p.seed + 9) * 0.9;
        p.vy += 0.25 + hash(p.seed + 10) * 0.6;
        p.vz += (hash(p.seed + 11) - 0.3) * 1.5;
      }
      p.slot = -1;
      p.want.copy(PAINT[(["navy", "orange", "white"] as const)[Math.floor(hash(p.seed) * 3)]]);
    });
    state.current.shown = id;
  };

  const hand = useHand({
    host,
    grips: () => grip.current,
    onPick: () => {
      if (still) return;
      const h = hand.current;
      for (const p of px.current) {
        if (p.slot < 0) continue;
        const dx = p.x - h.x;
        const dy = p.y - h.y;
        const d = Math.hypot(dx, dy) || 1;
        const f = 5 + hash(p.seed + state.current.burst) * 8;
        p.vx += (dx / d) * f;
        p.vy += (dy / d) * f;
        p.vz += 2 + hash(p.seed + 3 + state.current.burst) * 5;
        p.loose = 0.35 + hash(p.seed + 5) * 0.3;
      }
      state.current.burst++;
    },
  });

  useEffect(() => {
    const all = px.current;
    // A few drift about from the start; the rest wait off the page until the shape needs them.
    all.forEach((p) => drift(p, false));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 1 / 24);
    const t = clock.elapsedTime;
    const pl = place.current;
    const m = mesh.current;
    if (!m || !pl.ready) return;
    const h = hand.current;
    const all = px.current;
    const st = state.current;
    const { w: W, h: H } = view();
    const cell = Math.min(pl.w / SHAPE_BOX.cols, pl.h / SHAPE_BOX.rows);
    const bob = still ? 0 : Math.sin(t * 0.8) * 0.05;

    if (ready && st.shown !== active.current) gather(active.current, still);

    // The logo's habit: every so often a square on the right breaks away.
    st.shed -= dt;
    if (!still && st.shown && st.shed <= 0) {
      st.shed = 0.16 + Math.random() * 0.22;
      const shapeCells = cells[st.shown];
      for (let tries = 0; tries < 6; tries++) {
        const p = all[Math.floor(Math.random() * all.length)];
        if (p.slot < 0 || p.away > 0 || p.wait > 0) continue;
        const c = shapeCells[p.slot];
        if (c.x < -SHAPE_BOX.cols * 0.05 + (Math.random() - 0.5) * 18) continue;
        p.away = 2.2 + Math.random() * 1.6;
        p.ax = 0.9 + Math.random() * 0.7;
        p.ay = 0.3 + Math.random() * 0.6;
        break;
      }
    }

    const reach = h.held !== null ? 1.6 : 1.15;
    const shapeCells = st.shown ? cells[st.shown] : null;
    for (let i = 0; i < all.length; i++) {
      const p = all[i];
      let ax = 0;
      let ay = 0;
      let az = 0;
      let scale = 1;

      if (p.slot >= 0 && shapeCells) {
        const c = shapeCells[p.slot];
        let tx = pl.x + c.x * cell;
        let ty = pl.y + c.y * cell + bob;
        const tz = (hash(p.seed + p.slot) - 0.5) * cell * 0.5;
        if (p.away > 0) {
          p.away -= dt;
          // Out, then home again for the last half second.
          const out = p.away > 0.5 ? Math.min(1, (3.2 - p.away) / 1.4) : p.away / 0.5;
          const k = THREE.MathUtils.smoothstep(out, 0, 1);
          tx += p.ax * cell * 8 * k;
          ty += p.ay * cell * 8 * k;
          scale = 1 - 0.45 * k;
        }
        if (p.wait > 0) {
          p.wait -= dt;
          if (p.wait <= 0) {
            // Set off on a curve rather than a straight line.
            const dx = tx - p.x;
            const dy = ty - p.y;
            const side = hash(p.seed + 13) > 0.5 ? 1 : -1;
            p.vx += -dy * 0.9 * side;
            p.vy += dx * 0.9 * side;
            p.vz += 1.5 + hash(p.seed + 17) * 2;
          }
          // Until then it keeps drifting.
          p.vx *= 1 - 0.8 * dt;
          p.vy *= 1 - 0.8 * dt;
        } else {
          const k = p.loose > 0 ? 6 : 70;
          if (p.loose > 0) p.loose -= dt;
          ax += (tx - p.x) * k - p.vx * 11;
          ay += (ty - p.y) * k - p.vy * 11;
          az += (tz - p.z) * k - p.vz * 11;
        }
      } else if (p.park) {
        scale = 0;
      } else if (p.leaving && !still) {
        // Not needed: off the page to the right, then out of sight.
        ax += (2.6 - p.vx) * 1.4;
        ay += (0.9 - p.vy) * 1.2;
        scale = 0.8;
        if (p.x > W / 2 + 1 || p.y > H / 2 + 1) {
          p.park = true;
          p.leaving = false;
          p.s = 0;
        }
      } else if (!still) {
        // Free: float right and a little up, and come round again.
        ax += (0.32 + hash(p.seed + 5) * 0.3 - p.vx) * 1.2;
        ay += (0.08 + hash(p.seed + 6) * 0.12 - p.vy) * 1.2;
        az += -p.vz * 1.5;
        scale = 0.55 + hash(p.seed + 8) * 0.35;
        if (p.x > W / 2 + 0.8 || p.y > H / 2 + 0.8 || p.y < -H / 2 - 0.8) drift(p, true);
      } else {
        scale = p.leaving ? 0 : 0.55 + hash(p.seed + 8) * 0.35;
      }

      // A hand passing through moves them like wind.
      if (!still && h.inside) {
        const dx = p.x - h.x;
        const dy = p.y - h.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < reach * reach) {
          const d = Math.sqrt(d2) || 0.001;
          const f = (1 - d / reach) ** 2;
          ax += (dx / d) * f * 90 + THREE.MathUtils.clamp(h.vx, -20, 20) * f * 6;
          ay += (dy / d) * f * 90 + THREE.MathUtils.clamp(h.vy, -20, 20) * f * 6;
          az += f * 70;
        }
      }

      if (still && p.slot >= 0 && shapeCells) {
        const c = shapeCells[p.slot];
        p.x = pl.x + c.x * cell;
        p.y = pl.y + c.y * cell;
        p.z = 0;
        p.vx = p.vy = p.vz = 0;
      } else {
        p.vx += ax * dt;
        p.vy += ay * dt;
        p.vz += az * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.z += p.vz * dt;
      }

      // Tipped the way it is moving; free ones turn slowly.
      const free = p.slot < 0;
      const want = free
        ? { x: t * (0.3 + hash(p.seed) * 0.4), y: t * (0.2 + hash(p.seed + 1) * 0.3), z: t * 0.1 }
        : { x: THREE.MathUtils.clamp(p.vy * 0.16, -1.2, 1.2), y: THREE.MathUtils.clamp(-p.vx * 0.16, -1.2, 1.2), z: p.away > 0 ? (3.2 - p.away) * 1.2 : 0 };
      const k = free ? 1 : 1 - Math.pow(0.002, dt);
      p.rx += (want.x - p.rx) * k;
      p.ry += (want.y - p.ry) * k;
      p.rz += (want.z - p.rz) * k;
      p.s += (scale - p.s) * (1 - Math.pow(0.01, dt));
      p.col.lerp(p.want, 1 - Math.pow(0.002, dt));

      e.set(p.rx, p.ry, p.rz);
      q.setFromEuler(e);
      sc.setScalar(cell * 0.88 * p.s);
      m4.compose(v.set(p.x, p.y, p.z), q, sc);
      m.setMatrixAt(i, m4);
      m.setColorAt(i, p.col);
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;

    grip.current = [{ id: 0, x: pl.x, y: pl.y, z: 0, rx: (SHAPE_BOX.cols * cell) / 2, ry: (SHAPE_BOX.rows * cell) / 2 }];
    restHand(h, dt);
  });

  return (
    <instancedMesh ref={mesh} args={[geometry, material, count]} castShadow frustumCulled={false}>
      <instancedBufferAttribute attach="instanceColor" args={[new Float32Array(count * 3), 3]} />
    </instancedMesh>
  );
}

export function Swarm(props: {
  host: RefObject<HTMLElement | null>;
  spot: RefObject<HTMLElement | null>;
  shapes: ShapeId[];
  active: MutableRefObject<ShapeId>;
  ready: boolean;
  still: boolean;
  fallback?: ReactNode;
}) {
  const { fallback, ...rest } = props;
  return (
    <Stage fallback={fallback} shadow={0.18}>
      <Squares {...rest} />
    </Stage>
  );
}
