"use client";

import { useEffect, useMemo, useRef, type ReactNode, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { restHand, useHand, type Grip } from "../kit/useHand";
import { Stage } from "../kit/Stage";
import { useSpot } from "../kit/useSpot";
import { cover, picture, sized } from "../kit/pictures";

/*
 * A picture made of square tiles. A new picture arrives as a wave: each tile
 * lifts, drifts a little, turns over and lands showing its part of the next
 * one. Left alone, tiles on the right keep breaking away and floating off,
 * like the squares leaving the G, then slot back in. A hand held over it
 * raises the tiles nearest to it.
 */

const VERTEX = /* glsl */ `
attribute vec2 aCell;
uniform vec2 uGrid;
varying vec2 vA; varying vec2 vB; varying float vFace; varying float vLit;
void main(){
  vFace = normal.z;
  vec2 lp = position.xy + .5;
  vA = (aCell + lp) / uGrid;
  // Turned over about its upright, the back face reads mirrored.
  vB = (aCell + vec2(1. - lp.x, lp.y)) / uGrid;
  mat4 im = mat4(1.);
  #ifdef USE_INSTANCING
  im = instanceMatrix;
  #endif
  vec3 wn = normalize(mat3(modelMatrix) * mat3(im) * normal);
  vLit = clamp(dot(wn, normalize(vec3(-.35, .5, 1.))), 0., 1.);
  gl_Position = projectionMatrix * viewMatrix * modelMatrix * im * vec4(position, 1.);
}`;

const FRAGMENT = /* glsl */ `
uniform sampler2D uA; uniform sampler2D uB; uniform vec3 uSide;
varying vec2 vA; varying vec2 vB; varying float vFace; varying float vLit;
void main(){
  vec3 col;
  if (vFace > .5) col = texture2D(uA, vA).rgb * mix(.86, 1., vLit);
  else if (vFace < -.5) col = texture2D(uB, vB).rgb * mix(.86, 1., vLit);
  else col = uSide * mix(.62, 1., vLit);
  gl_FragColor = vec4(col, 1.);
  #include <colorspace_fragment>
}`;

type Tile = {
  c: number;
  r: number;
  seed: number;
  /** Seconds before it turns over, then how far it has turned, 0 to 1. */
  wait: number;
  turn: number;
  /** Seconds left floating away. */
  away: number;
  /** Arriving the first time: how far grown, 0 to 1. */
  grow: number;
  pop: number;
  tiltX: number;
  tiltY: number;
};

const m4 = new THREE.Matrix4();
const q = new THREE.Quaternion();
const e = new THREE.Euler();
const v = new THREE.Vector3();
const s = new THREE.Vector3();
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const rand = (n: number) => {
  const x = Math.sin(n * 91.7 + 13.1) * 43758.5453;
  return x - Math.floor(x);
};

function Tiles({
  host,
  spot,
  pictures,
  index,
  pulse,
  aspect,
  cols,
  still,
  onPick,
}: {
  host: RefObject<HTMLElement | null>;
  spot: RefObject<HTMLElement | null>;
  pictures: string[];
  index: number;
  pulse: number;
  aspect: number;
  cols: number;
  still: boolean;
  onPick?: () => void;
}) {
  const place = useSpot(host, spot);
  const mesh = useRef<THREE.InstancedMesh>(null);
  const rows = Math.max(4, Math.round(cols / aspect));
  const count = cols * rows;

  const geometry = useMemo(() => {
    const g = new THREE.BoxGeometry(1, 1, 1);
    const cells = new Float32Array(count * 2);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cells.set([c, r], (r * cols + c) * 2);
    g.setAttribute("aCell", new THREE.InstancedBufferAttribute(cells, 2));
    return g;
  }, [cols, rows, count]);

  const made = useRef(new Map<string, THREE.Texture>());
  const texture = (src: string) => {
    let t = made.current.get(src);
    if (!t) {
      const w = 1280;
      const h = Math.round(w / aspect);
      t = picture(
        w,
        h,
        (c, [img]) => {
          c.fillStyle = "#e6ebf4";
          c.fillRect(0, 0, w, h);
          if (img) cover(c, img, 0, 0, w, h);
        },
        [sized(src, 1200)]
      );
      t.generateMipmaps = true;
      made.current.set(src, t);
    }
    return t;
  };

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        uniforms: {
          uA: { value: null },
          uB: { value: null },
          uGrid: { value: new THREE.Vector2(cols, rows) },
          uSide: { value: new THREE.Color("#d5dce8") },
        },
      }),
    [cols, rows]
  );

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material]
  );
  useEffect(() => {
    const kept = made.current;
    return () => kept.forEach((t) => t.dispose());
  }, []);

  const tiles = useRef<Tile[]>([]);
  if (tiles.current.length !== count) {
    tiles.current = Array.from({ length: count }, (_, i) => ({
      c: i % cols,
      r: Math.floor(i / cols),
      seed: i * 1.618,
      wait: 0,
      turn: -1,
      away: 0,
      grow: still ? 1 : 0,
      pop: 0,
      tiltX: 0,
      tiltY: 0,
    }));
  }

  const show = useRef({ shown: -1, next: -1, pending: -1, pulse, shed: 1.5, intro: 0 });
  const grip = useRef<Grip[]>([]);
  const hand = useHand({ host, grips: () => grip.current, onPick: () => onPick?.() });

  /** Start the wave that turns every tile over to the picture asked for. */
  const begin = (to: number) => {
    const sh = show.current;
    material.uniforms.uB.value = texture(pictures[to]);
    sh.next = to;
    for (const t of tiles.current) {
      t.wait = (t.c / cols) * 0.75 + ((rows - 1 - t.r) / rows) * 0.25 + rand(t.seed) * 0.18;
      t.turn = 0;
      t.away = 0;
    }
  };

  // Every picture is fetched once the first is up, so a wave never turns over to a blank.
  useEffect(() => {
    const id = window.setTimeout(() => pictures.forEach((src) => texture(src)), 900);
    return () => window.clearTimeout(id);
  }, [pictures]); // eslint-disable-line react-hooks/exhaustive-deps

  useFrame((_, delta) => {
    const dt = Math.min(delta, 1 / 24);
    const p = place.current;
    const m = mesh.current;
    if (!m || !p.ready || !pictures.length) return;
    const sh = show.current;
    const h = hand.current;
    const all = tiles.current;
    const u = material.uniforms;

    if (sh.shown < 0) {
      sh.shown = index;
      u.uA.value = texture(pictures[index]);
      u.uB.value = u.uA.value;
    }
    const busy = sh.next >= 0;
    if (index !== sh.shown && index !== sh.next) {
      if (still) {
        sh.shown = index;
        u.uA.value = texture(pictures[index]);
      } else if (busy) sh.pending = index;
      else begin(index);
    }
    if (pulse !== sh.pulse) {
      sh.pulse = pulse;
      if (!busy && !still) begin(sh.shown);
    }

    const ts = Math.min(p.w / cols, p.h / rows);
    const x0 = p.x - (cols * ts) / 2 + ts / 2;
    const y0 = p.y - (rows * ts) / 2 + ts / 2;
    const reach = ts * 6;

    // Now and then a tile near the right edge breaks off and floats away.
    sh.shed -= dt;
    if (!still && !busy && sh.shed <= 0) {
      sh.shed = 0.55 + Math.random() * 0.7;
      for (let tries = 0; tries < 5; tries++) {
        const t = all[Math.floor(Math.random() * all.length)];
        if (t.away > 0 || t.grow < 1) continue;
        if (t.c < cols * 0.6 + Math.random() * cols * 0.3) continue;
        t.away = 2.6 + Math.random() * 1.2;
        break;
      }
    }

    sh.intro += dt;
    for (let i = 0; i < all.length; i++) {
      const t = all[i];
      let x = x0 + t.c * ts;
      let y = y0 + t.r * ts;
      let z = 0;
      let rx = 0;
      let ry = 0;
      let rz = 0;
      let k = 1;

      if (t.grow < 1) {
        const start = (t.c / cols) * 0.7 + rand(t.seed + 3) * 0.35;
        if (sh.intro > start) t.grow = Math.min(1, t.grow + dt / 0.55);
        const g = ease(t.grow);
        k = g;
        z = (1 - g) * ts * 6;
        rx = (1 - g) * 1.4;
      }

      if (t.turn >= 0) {
        if (t.wait > 0) t.wait -= dt;
        else t.turn = Math.min(1, t.turn + dt / 0.85);
        const f = ease(t.turn);
        const lift = Math.sin(Math.PI * t.turn);
        ry = Math.PI * f;
        z += lift * ts * 3.2;
        x += lift * ts * (0.9 + rand(t.seed) * 0.8);
        y += lift * ts * (0.4 + rand(t.seed + 1) * 0.6);
      }

      if (t.away > 0) {
        t.away -= dt;
        const out = t.away > 0.45 ? Math.min(1, (3.8 - t.away) / 1.6) : 0;
        const back = t.away <= 0.45 ? 1 - t.away / 0.45 : 0;
        const o = THREE.MathUtils.smootherstep(out, 0, 1);
        if (t.away > 0.45) {
          x += o * ts * (7 + rand(t.seed + 4) * 5);
          y += o * ts * (2 + rand(t.seed + 5) * 4);
          z += o * ts * 2.5;
          rz = o * (1.5 + rand(t.seed) * 2);
          rx = o * 0.8;
          k *= 1 - o * 0.55;
        } else {
          // Back in its slot, growing from nothing.
          k *= ease(back);
        }
      }

      // Raised toward the hand that is over it.
      let pop = 0;
      let tx = 0;
      let ty = 0;
      if (!still && h.inside) {
        const dx = x0 + t.c * ts - h.x;
        const dy = y0 + t.r * ts - h.y;
        const d = Math.hypot(dx, dy);
        if (d < reach) {
          pop = (1 - d / reach) ** 2;
          tx = (-dy / reach) * pop;
          ty = (dx / reach) * pop;
        }
      }
      const f = 1 - Math.pow(0.0004, dt);
      t.pop += (pop - t.pop) * f;
      t.tiltX += (tx - t.tiltX) * f;
      t.tiltY += (ty - t.tiltY) * f;
      z += t.pop * ts * 2.4;
      rx += t.tiltX * 0.9;
      ry += t.tiltY * 0.9;

      e.set(rx, ry, rz);
      m4.compose(v.set(x, y, z), q.setFromEuler(e), s.set(ts * 0.998 * k, ts * 0.998 * k, ts * 0.24 * Math.max(k, 0.001)));
      m.setMatrixAt(i, m4);
    }
    m.instanceMatrix.needsUpdate = true;

    // Every tile has turned over: the new picture is now the front.
    if (busy && all.every((t) => t.turn >= 1)) {
      sh.shown = sh.next;
      sh.next = -1;
      u.uA.value = u.uB.value;
      for (const t of all) t.turn = -1;
      if (sh.pending >= 0 && sh.pending !== sh.shown) {
        const to = sh.pending;
        sh.pending = -1;
        begin(to);
      } else sh.pending = -1;
    }

    grip.current = [{ id: 0, x: p.x, y: p.y, z: 0, rx: (cols * ts) / 2, ry: (rows * ts) / 2 }];
    restHand(h, dt);
  });

  return <instancedMesh ref={mesh} args={[geometry, material, count]} castShadow frustumCulled={false} />;
}

export function Mosaic(props: {
  host: RefObject<HTMLElement | null>;
  spot: RefObject<HTMLElement | null>;
  pictures: string[];
  /** Which picture to show. Changing it sends the wave across. */
  index: number;
  /** Change it to send a wave across the same picture. */
  pulse?: number;
  /** The pictures' width over their height. */
  aspect?: number;
  /** Tiles across. */
  cols?: number;
  still: boolean;
  onPick?: () => void;
  fallback?: ReactNode;
}) {
  const { fallback, pulse = 0, aspect = 1600 / 748, cols = 36, ...rest } = props;
  return (
    <Stage fallback={fallback} shadow={0.2}>
      <Tiles {...rest} pulse={pulse} aspect={aspect} cols={cols} />
    </Stage>
  );
}
