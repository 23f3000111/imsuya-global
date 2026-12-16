"use client";

import { useEffect, useMemo, useRef, type ReactNode, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Rig, Spring } from "../kit/rig";
import { restHand, useHand, type Grip } from "../kit/useHand";
import { Stage, VIEW } from "../kit/Stage";
import { useSpot } from "../kit/useSpot";
import { face, picture } from "../kit/pictures";
import { Badge, BADGE_H, BADGE_W, type Person } from "../objects/Badge";

/*
 * "People you can actually reach." So reach: each person hangs there on a
 * lanyard. Pull a badge, throw it, or tap it to turn it over.
 */

const LINKS = 7;
const SAMPLES = 26;
const STRAP = 0.2;

const UP = new THREE.Vector3(0, 1, 0);
const up = new THREE.Vector3();
const side = new THREE.Vector3();
const point = new THREE.Vector3();
const q1 = new THREE.Quaternion();
const q2 = new THREE.Quaternion();

function ribbon(color: string) {
  const map = picture(1024, 64, (c) => {
    c.fillStyle = color;
    c.fillRect(0, 0, 1024, 64);
    c.fillStyle = color === "#f04e23" ? "#081d38" : "#ffffff";
    c.font = face(600, 34);
    c.textBaseline = "middle";
    c.letterSpacing = "1px";
    for (let i = 0; i < 3; i++) c.fillText("Imsuya Global", 40 + i * 341, 34);
  });
  map.wrapS = THREE.RepeatWrapping;
  return new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide, toneMapped: false });
}

function strip() {
  const g = new THREE.BufferGeometry();
  const n = SAMPLES + 1;
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 2 * 3), 3));
  g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(n * 2 * 3).fill(0).map((_, i) => (i % 3 === 2 ? 1 : 0)), 3));
  const uv = new Float32Array(n * 2 * 2);
  const index: number[] = [];
  for (let i = 0; i < n; i++) {
    uv.set([(i / SAMPLES) * 1.15, 0, (i / SAMPLES) * 1.15, 1], i * 4);
    if (i < SAMPLES) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  g.setIndex(index);
  return g;
}

function Passes({
  host,
  spot,
  people,
  still,
}: {
  host: RefObject<HTMLElement | null>;
  spot: RefObject<HTMLElement | null>;
  people: Person[];
  still: boolean;
}) {
  const place = useSpot(host, spot);
  const group = useRef<(THREE.Group | null)[]>([]);
  const straps = useMemo(() => people.map(strip), [people]);
  const cloth = useMemo(() => ["#081d38", "#f04e23", "#081d38"].map(ribbon), []);
  useEffect(() => () => straps.forEach((s) => s.dispose()), [straps]);
  useEffect(
    () => () =>
      cloth.forEach((m) => {
        m.map?.dispose();
        m.dispose();
      }),
    [cloth]
  );

  const curve = useMemo(() => new THREE.CatmullRomCurve3(Array.from({ length: LINKS + 2 }, () => new THREE.Vector3())), []);
  const turned = useRef(people.map(() => false));
  const twists = useRef<Spring[]>([]);
  if (!twists.current.length) {
    twists.current = people.map((_, i) => {
      const s = new Spring(still ? 0 : (i % 2 ? -1 : 1) * 2.4, 15, 2.1);
      s.target = 0;
      return s;
    });
  }
  const grip = useRef<Grip[]>([]);
  const rig = useRef<{ rig: Rig; key: string; scale: number; len: number } | null>(null);
  /** How far above its place each badge still is as it is lowered in. */
  const lifts = useRef<{ spring: Spring; by: number }[]>([]);

  const hand = useHand({
    host,
    grips: () => grip.current,
    onPick: (i) => {
      turned.current[i] = !turned.current[i];
      twists.current[i].target += Math.PI * (turned.current[i] ? 1 : -1);
      twists.current[i].speed += turned.current[i] ? 5 : -5;
    },
    onLetGo: (i) => {
      const r = rig.current?.rig;
      if (r) twists.current[i].speed += THREE.MathUtils.clamp(r.velocity(i * (LINKS + 2) + LINKS + 1, 0) * 0.3, -9, 9);
    },
  });

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 1 / 24);
    const p = place.current;
    if (!p.ready) return;
    const t = clock.elapsedTime;
    const h = hand.current;
    const n = people.length;

    // The badges share the width they are given and hang from above the frame.
    const gap = p.w / n;
    const scale = Math.min((gap * 0.9) / BADGE_W, (p.h * 0.9) / BADGE_H, 1.35);
    const top = VIEW / 2 + 1.4;
    const key = `${p.x.toFixed(1)}:${p.y.toFixed(1)}:${gap.toFixed(1)}:${scale.toFixed(2)}`;
    const per = LINKS + 2;

    if (!rig.current || rig.current.key !== key) {
      const r = new Rig(per * n);
      r.drag = 1.05;
      const rest = p.y + (BADGE_H * scale) / 2 + 0.12 * scale;
      for (let i = 0; i < n; i++) {
        const x = p.x + (i - (n - 1) / 2) * gap;
        // Not a parade: each one hangs at its own height.
        const drop = rest + [0.28, -0.34, 0.1][i % 3] * scale;
        const seg = (top - drop) / LINKS;
        for (let j = 0; j <= LINKS; j++) r.place(i * per + j, x, top - j * seg, 0, j === 0 ? 0 : 0.12);
        const bottom = drop - (BADGE_H * scale) / 2 - 0.16 * scale;
        r.place(i * per + LINKS + 1, x, bottom, 0, 2.4);
        for (let j = 0; j < LINKS; j++) r.link(i * per + j, i * per + j + 1, seg, 0);
        r.link(i * per + LINKS, i * per + LINKS + 1, drop - bottom);
      }
      // Lowered in from above, one after the other, the first time only.
      if (!rig.current) {
        lifts.current = people.map((_, i) => {
          const spring = new Spring(still ? 0 : 8.5 + i * 2.2, 22, 5.6);
          spring.target = 0;
          if (!still) r.kick(i * per + LINKS + 1, (i % 2 ? 1 : -1) * 1.8, 0, 1.2);
          return { spring, by: 0 };
        });
      } else lifts.current.forEach((l) => (l.by = 0));
      rig.current = { rig: r, key, scale, len: top };
    }
    const r = rig.current.rig;
    lifts.current.forEach((l, i) => {
      const now = l.spring.advance(dt);
      r.shift(0, now - l.by, 0, i * per, per);
      l.by = now;
    });

    for (let i = 0; i < n; i++) {
      const o = i * per + LINKS + 1;
      if (h.held === i) {
        r.push(o, (h.hx - r.x(o)) * 380 - r.velocity(o, 0) * 25, (h.hy - r.y(o)) * 380 - r.velocity(o, 1) * 25, (0.7 - r.z(o)) * 90 - r.velocity(o, 2) * 14);
      } else if (!still) {
        const near = Math.hypot((h.x - r.x(o)) / (BADGE_W * scale * 0.75), (h.y - r.y(o)) / (BADGE_H * scale * 0.7));
        if (h.inside && h.held === null && near < 1) {
          r.push(o, THREE.MathUtils.clamp(h.vx, -24, 24) * (1 - near) * 1.5, 0, -Math.abs(THREE.MathUtils.clamp(h.vx, -24, 24)) * (1 - near) * 0.3);
          twists.current[i].speed += THREE.MathUtils.clamp(h.vx, -18, 18) * (1 - near) * 0.011;
        }
        r.push(o, Math.sin(t * 0.8 + i * 2.2) * 0.26, 0, Math.cos(t * 0.6 + i * 1.7) * 0.34);
      }
      // Keep neighbours from passing through each other.
      if (i > 0) {
        const a = (i - 1) * per + LINKS + 1;
        const gapNow = r.x(o) - r.x(a);
        const least = BADGE_W * scale * 1.02;
        if (Math.abs(r.y(o) - r.y(a)) < BADGE_H * scale * 0.9 && gapNow < least && Math.abs(r.z(o) - r.z(a)) < 0.45) {
          const shove = (least - gapNow) * 70;
          r.push(o, shove, 0, 0);
          r.push(a, -shove, 0, 0);
        }
      }
    }
    r.advance(dt);
    restHand(h, dt);

    const grips: Grip[] = [];
    for (let i = 0; i < n; i++) {
      const last = i * per + LINKS;
      const o = last + 1;
      up.set(r.x(last) - r.x(o), r.y(last) - r.y(o), r.z(last) - r.z(o)).normalize();
      const sway = still ? 0 : Math.sin(t * 0.5 + i * 2.4) * 0.16;
      const base = twists.current[i].advance(dt) + sway;
      q1.setFromUnitVectors(UP, up);
      q2.setFromAxisAngle(UP, base);
      const g = group.current[i];
      if (g) {
        g.visible = true;
        g.position.set(r.x(o), r.y(o), r.z(o));
        g.quaternion.copy(q1).multiply(q2);
        g.scale.setScalar(scale);
      }
      grips.push({ id: i, x: r.x(o), y: r.y(o), z: r.z(o), rx: (BADGE_W / 2) * scale, ry: (BADGE_H / 2) * scale });

      // The strap: flat against the wall at the top, turning with the badge below.
      for (let j = 0; j <= LINKS; j++) curve.points[j].set(r.x(i * per + j), r.y(i * per + j), r.z(i * per + j));
      curve.points[LINKS + 1].set(r.x(last) - up.x * 0.1 * scale, r.y(last) - up.y * 0.1 * scale, r.z(last) - up.z * 0.1 * scale);
      const pos = straps[i].attributes.position as THREE.BufferAttribute;
      for (let s = 0; s <= SAMPLES; s++) {
        const k = s / SAMPLES;
        curve.getPoint(k, point);
        const a = base * k * k;
        side.set(Math.cos(a), 0, -Math.sin(a)).multiplyScalar((STRAP / 2) * scale);
        pos.setXYZ(s * 2, point.x - side.x, point.y, point.z - side.z);
        pos.setXYZ(s * 2 + 1, point.x + side.x, point.y, point.z + side.z);
      }
      pos.needsUpdate = true;
      straps[i].computeBoundingSphere();
    }
    grip.current = grips;
  });

  return (
    <>
      {people.map((person, i) => (
        <group key={person.name}>
          <mesh geometry={straps[i]} material={cloth[i % 3]} castShadow frustumCulled={false} />
          <group ref={(g) => { group.current[i] = g; }} visible={false}>
            <Badge person={person} />
          </group>
        </group>
      ))}
    </>
  );
}

export function Lanyards(props: {
  host: RefObject<HTMLElement | null>;
  spot: RefObject<HTMLElement | null>;
  people: Person[];
  still: boolean;
  fallback?: ReactNode;
}) {
  const { fallback, ...rest } = props;
  return (
    <Stage fallback={fallback} shadow={0.2}>
      <Passes {...rest} />
    </Stage>
  );
}
