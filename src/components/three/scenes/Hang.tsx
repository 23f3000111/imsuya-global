"use client";

import { useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Rig, Spring } from "../kit/rig";
import { restHand, useHand, type Grip } from "../kit/useHand";
import { Cord, type CordHandle } from "../kit/Cord";
import { Stage, VIEW } from "../kit/Stage";
import { useSpot } from "../kit/useSpot";
import { Mark, type MarkHandle } from "../objects/Mark";
import { Browser, BROWSER_RATIO } from "../objects/Browser";
import { Phone } from "../objects/Phone";
import { Orb } from "../objects/Orb";
import { Proof, proofHeight } from "../objects/Proof";

/*
 * A thing on a cord. The service and project pages each hang one or two of the
 * things they are about in front of their headline: pull it, throw it, or tap
 * it. A browser window turns round to show the next site on its other side.
 */

export type Site = { image: string; address: string };

export type Hung = {
  id: string;
  /** Its middle, as a share of the space it is given; 0 is the centre. */
  x: number;
  y: number;
  /** Its width, as a share of that space's width. */
  size: number;
  /** How far in front of the wall. */
  z?: number;
} & (
  | { kind: "browser"; sites: Site[] }
  | { kind: "phone" }
  | { kind: "orb" }
  | { kind: "mark" }
  | { kind: "board"; image: string; name: string; note: string }
);

/** Each object as it is modelled: its size, and how far above its middle the cord ties on. */
const BUILT: Record<Hung["kind"], { w: number; h: number; eye: number }> = {
  browser: { w: 4.14, h: 4 * BROWSER_RATIO + 0.14, eye: (4 * BROWSER_RATIO) / 2 + 0.25 },
  phone: { w: 1.476, h: 3, eye: 1.64 },
  orb: { w: 2, h: 2, eye: 1 },
  mark: { w: 1.48, h: 1.04, eye: 0.5 },
  board: { w: 4, h: proofHeight(4), eye: proofHeight(4) / 2 + 0.24 },
};

const LINKS = 5;
const PER = LINKS + 2;

const UP = new THREE.Vector3(0, 1, 0);
const up = new THREE.Vector3();
const q1 = new THREE.Quaternion();
const q2 = new THREE.Quaternion();

/** The window, with a new site waiting on the side you can't see. */
function Window({ sites, turns }: { sites: Site[]; turns: number }) {
  // An even number of turns shows the front, an odd number the back.
  const front = sites[(turns % 2 ? turns + 1 : turns) % sites.length];
  const back = sites[(turns % 2 ? turns : turns + 1) % sites.length];
  return <Browser front={front} back={back} width={4} />;
}

function Things({
  host,
  spot,
  items,
  still,
}: {
  host: RefObject<HTMLElement | null>;
  spot: RefObject<HTMLElement | null>;
  items: Hung[];
  still: boolean;
}) {
  const place = useSpot(host, spot);
  const groups = useRef<(THREE.Group | null)[]>([]);
  const cords = useRef<(CordHandle | null)[]>([]);
  const mark = useRef<MarkHandle>(null);
  const level = useRef(0);
  const say = useRef(0);
  const grip = useRef<Grip[]>([]);
  const rig = useRef<{ rig: Rig; key: string; scales: number[] } | null>(null);
  /** How far above its place each thing still is as it is lowered in. */
  const lifts = useRef<{ spring: Spring; by: number }[]>([]);
  const [turns, setTurns] = useState(() => items.map(() => 0));

  const twists = useRef<Spring[]>([]);
  if (!twists.current.length) {
    twists.current = items.map((_, i) => {
      const s = new Spring(still ? 0 : (i % 2 ? 1 : -1) * 2.2, 13, 2.3);
      s.target = 0;
      return s;
    });
  }

  const tap = (i: number) => {
    const item = items[i];
    const twist = twists.current[i];
    if (item.kind === "browser") {
      if (item.sites.length < 2) {
        twist.target += Math.PI * 2;
        twist.speed += 6;
        return;
      }
      // The new side is drawn once the window is edge on, out of sight.
      twist.target += Math.PI;
      twist.speed += 5;
      window.setTimeout(() => setTurns((was) => was.map((n, k) => (k === i ? n + 1 : n))), 620);
      return;
    }
    if (item.kind === "orb") {
      say.current = 1;
      return;
    }
    twist.target += Math.PI * 2;
    twist.speed += 6;
    if (item.kind === "mark") mark.current?.scatter(5);
  };

  const hand = useHand({
    host,
    grips: () => grip.current,
    onPick: tap,
    onLetGo: (i) => {
      const r = rig.current?.rig;
      if (!r) return;
      const o = i * PER + LINKS + 1;
      const speed = Math.hypot(r.velocity(o, 0), r.velocity(o, 1));
      twists.current[i].speed += THREE.MathUtils.clamp(r.velocity(o, 0) * 0.34, -10, 10);
      if (items[i].kind === "mark" && speed > 3) mark.current?.scatter(Math.min(7, speed * 0.34));
      if (items[i].kind === "orb") say.current = Math.min(1, speed * 0.09);
    },
  });

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 1 / 24);
    const p = place.current;
    if (!p.ready) return;
    const t = clock.elapsedTime;
    const h = hand.current;
    const top = VIEW / 2 + 1.2;

    const key = `${p.x.toFixed(1)}:${p.y.toFixed(1)}:${p.w.toFixed(1)}:${p.h.toFixed(1)}`;
    if (!rig.current || rig.current.key !== key) {
      const r = new Rig(PER * items.length);
      r.drag = 0.9;
      const scales = items.map((item, i) => {
        const b = BUILT[item.kind];
        const s = (p.w * item.size) / b.w;
        const x = p.x + item.x * p.w;
        const y = p.y + item.y * p.h;
        const z = item.z ?? 0;
        const tie = y + b.eye * s;
        const seg = Math.max(0.1, (top - tie) / LINKS);
        for (let j = 0; j <= LINKS; j++) r.place(i * PER + j, x, top - j * seg, z, j === 0 ? 0 : 0.1);
        r.place(i * PER + LINKS + 1, x, y, z, 2.6);
        for (let j = 0; j < LINKS; j++) r.link(i * PER + j, i * PER + j + 1, seg);
        r.link(i * PER + LINKS, i * PER + LINKS + 1, b.eye * s);
        return s;
      });
      // Lowered in from above, one after the other, the first time only.
      if (!rig.current) {
        lifts.current = items.map((_, i) => {
          const spring = new Spring(still ? 0 : 9 + i * 2.5, 22, 5.6);
          spring.target = 0;
          if (!still) r.kick(i * PER + LINKS + 1, (i % 2 ? 1 : -1) * 2.4, 0, 1);
          return { spring, by: 0 };
        });
      } else lifts.current.forEach((l) => (l.by = 0));
      rig.current = { rig: r, key, scales };
    }
    const { rig: r, scales } = rig.current;
    lifts.current.forEach((l, i) => {
      const now = l.spring.advance(dt);
      r.shift(0, now - l.by, 0, i * PER, PER);
      l.by = now;
    });

    items.forEach((item, i) => {
      const o = i * PER + LINKS + 1;
      const s = scales[i];
      const b = BUILT[item.kind];
      const z = item.z ?? 0;
      if (h.held === i) {
        r.push(
          o,
          (h.hx - r.x(o)) * 390 - r.velocity(o, 0) * 25,
          (h.hy - r.y(o)) * 390 - r.velocity(o, 1) * 25,
          (z + 0.5 - r.z(o)) * 90 - r.velocity(o, 2) * 14
        );
        return;
      }
      // Each one keeps to its own distance from the wall, so two never meet.
      r.push(o, 0, 0, (z - r.z(o)) * 7 - r.velocity(o, 2) * 1.2);
      if (still) return;
      const near = Math.hypot((h.x - r.x(o)) / (b.w * s * 0.62), (h.y - r.y(o)) / (b.h * s * 0.7));
      if (h.inside && h.held === null && near < 1) {
        const air = THREE.MathUtils.clamp(h.vx, -24, 24) * (1 - near);
        r.push(o, air * 1.35, 0, -Math.abs(air) * 0.25);
        twists.current[i].speed += air * 0.01;
      }
      r.push(o, Math.sin(t * 0.7 + i * 2.2) * 0.24, 0, Math.cos(t * 0.55 + i * 1.7) * 0.3);
    });
    r.advance(dt);
    restHand(h, dt);

    say.current = Math.max(0, say.current - dt * 0.55);
    level.current = still ? 0 : say.current > 0 ? say.current * (0.55 + Math.sin(t * 13) * 0.25 + Math.sin(t * 7.3) * 0.2) : 0.05;

    const grips: Grip[] = [];
    items.forEach((item, i) => {
      const tie = i * PER + LINKS;
      const o = tie + 1;
      const s = scales[i];
      const b = BUILT[item.kind];
      up.set(r.x(tie) - r.x(o), r.y(tie) - r.y(o), r.z(tie) - r.z(o)).normalize();
      const turn = twists.current[i].advance(dt) + (still ? 0 : Math.sin(t * 0.42 + i * 2.1) * 0.2);
      const g = groups.current[i];
      if (g) {
        g.visible = true;
        g.position.set(r.x(o), r.y(o), r.z(o));
        g.quaternion.copy(q1.setFromUnitVectors(UP, up)).multiply(q2.setFromAxisAngle(UP, turn));
        g.scale.setScalar(s);
      }
      for (let j = 0; j < LINKS; j++) {
        const a = i * PER + j;
        cords.current[i * LINKS + j]?.span(r.x(a), r.y(a), r.z(a), r.x(a + 1), r.y(a + 1), r.z(a + 1));
      }
      grips.push({ id: i, x: r.x(o), y: r.y(o), z: r.z(o), rx: (b.w / 2) * s, ry: (b.h / 2) * s });
    });
    grip.current = grips;
  });

  const drawn = useMemo(
    () =>
      items.map((item, i): ReactNode => {
        switch (item.kind) {
          case "browser":
            return <Window sites={item.sites} turns={turns[i]} />;
          case "phone":
            return <Phone height={3} />;
          case "orb":
            return <Orb tone="night" level={level} />;
          case "mark":
            return <Mark ref={mark} size={1} />;
          case "board":
            return <Proof width={4} image={item.image} name={item.name} sector={item.note} />;
        }
      }),
    [items, turns]
  );

  return (
    <>
      {items.map((item, i) => (
        <group key={item.id}>
          {Array.from({ length: LINKS }, (_, j) => (
            <Cord
              key={j}
              ref={(c) => {
                cords.current[i * LINKS + j] = c;
              }}
              thick={0.016}
            />
          ))}
          <group
            ref={(g) => {
              groups.current[i] = g;
            }}
            visible={false}
          >
            {drawn[i]}
          </group>
        </group>
      ))}
    </>
  );
}

export function Hang(props: {
  host: RefObject<HTMLElement | null>;
  spot: RefObject<HTMLElement | null>;
  items: Hung[];
  still: boolean;
  fallback?: ReactNode;
}) {
  const { fallback, ...rest } = props;
  return (
    <Stage fallback={fallback} shadow={0.21}>
      <Things {...rest} />
    </Stage>
  );
}
