"use client";

import { useEffect, useMemo, useRef, type ReactNode, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Rig, Spring } from "../kit/rig";
import { restHand, useHand, type Grip } from "../kit/useHand";
import { Cord, type CordHandle } from "../kit/Cord";
import { Stage, VIEW } from "../kit/Stage";
import { finishes } from "../kit/finish";
import { Mark, type MarkHandle } from "../objects/Mark";
import { Browser, BROWSER_RATIO } from "../objects/Browser";
import { Phone } from "../objects/Phone";
import { Orb } from "../objects/Orb";

/*
 * The home page's sculpture: a balancing mobile of the things Imsuya makes.
 * Every arm finds its own balance point from the weights on either end, so the
 * whole piece hangs level by physics rather than by being told to.
 */

export type MobileId = "brands" | "websites" | "software" | "assistants";

type Thing = {
  kind: "thing";
  id: MobileId;
  cord: number;
  weight: number;
  size: number;
  /** Something else tied underneath. */
  below?: Thing;
};
type Arm = { kind: "arm"; cord: number; span: number; rise: number; yaw: number; left: Part; right: Part };
type Part = Thing | Arm;

const SITES = {
  front: { image: "/work/roadtainers.jpg", address: "roadtainers.co.ke" },
  back: { image: "/work/twinkle-kidz.jpg", address: "twinklekidzttdi.com" },
};

/** Half width and height of each thing, and how far its eye is above its middle. */
function measure(t: Thing): { rx: number; ry: number; drop: number } {
  switch (t.id) {
    case "brands":
      return { rx: t.size * 0.74, ry: t.size * 0.52, drop: t.size * 0.5 };
    case "websites":
      return { rx: t.size / 2 + 0.08, ry: (t.size * BROWSER_RATIO) / 2 + 0.08, drop: (t.size * BROWSER_RATIO) / 2 + 0.24 };
    case "software":
      return { rx: t.size * 0.25, ry: t.size / 2, drop: t.size / 2 + 0.14 };
    case "assistants":
      return { rx: t.size, ry: t.size, drop: t.size };
  }
}

/** The arrangement for a wide screen, stretched to fit it. */
const wide = (w: number): { root: Part; x: number; y: number } => {
  // Solved from the weights below so the last thing on the right always ends
  // just inside the frame.
  const k = THREE.MathUtils.clamp(0.054 * w - 0.14, 0.5, 1.15);
  const s = THREE.MathUtils.clamp(w / 18, 0.74, 1.04);
  return {
    x: w * 0.05,
    y: 3.5,
    root: {
      kind: "arm", cord: 3, span: 10.5 * k, rise: 0.66, yaw: -0.1,
      left: { kind: "thing", id: "brands", cord: 0.2, weight: 2.45, size: 1.76 * s },
      right: {
        kind: "arm", cord: 0.5, span: 6.5 * k, rise: 0.46, yaw: 0.16,
        left: { kind: "thing", id: "websites", cord: 0.22, weight: 2.35, size: 4.15 * s },
        right: {
          kind: "arm", cord: 0.55, span: 3.05 * k, rise: 0.3, yaw: -0.2,
          left: { kind: "thing", id: "software", cord: 0.24, weight: 1.15, size: 3.2 * s },
          right: { kind: "thing", id: "assistants", cord: 0.95, weight: 1, size: 0.86 * s },
        },
      },
    },
  };
};

/** And for a phone held upright: two sides, each with something tied below. */
const tall = (w: number, short: boolean): { root: Part; x: number; y: number } => {
  // A short phone has less room above the headline, so everything is smaller.
  const k = THREE.MathUtils.clamp(w / 4.7, 0.85, short ? 1.06 : 1.5);
  return {
    x: -0.06 * k,
    y: 3.5,
    root: {
      kind: "arm", cord: 2.6, span: 2.45 * k, rise: 0.4, yaw: 0,
      left: {
        kind: "thing", id: "brands", cord: 0.16, weight: 1.2, size: 1.28 * k,
        below: { kind: "thing", id: "software", cord: 0.22, weight: 0.8, size: short ? 1.75 : 2.25 },
      },
      right: {
        kind: "thing", id: "websites", cord: 0.16, weight: 1.35, size: 2 * k,
        below: { kind: "thing", id: "assistants", cord: 0.42, weight: 0.65, size: 0.56 * k },
      },
    },
  };
};

/** Every joint of the wire weighs a little, and has to be counted or the piece tips over. */
const JOINT = 0.08;
const weigh = (p: Part): number =>
  p.kind === "thing" ? p.weight + (p.below ? weigh(p.below) : 0) : weigh(p.left) + weigh(p.right) + JOINT * 3;

type BuiltArm = {
  p: number; l: number; r: number; left: number; right: number; rise: number; yaw: number; from: number; phase: number;
  /** Every point carried by each end. */
  onLeft: number[]; onRight: number[];
};
type BuiltThing = { o: number; from: number; hung: number; thing: Thing; rx: number; ry: number; drop: number; phase: number };

function assemble(layout: { root: Part; x: number; y: number }) {
  const points: { x: number; y: number; w: number }[] = [];
  const links: [number, number, number][] = [];
  const arms: BuiltArm[] = [];
  const things: BuiltThing[] = [];
  const add = (x: number, y: number, w: number) => points.push({ x, y, w }) - 1;

  const hang = (part: Part, from: number, x: number, y: number, hung = 0) => {
    if (part.kind === "thing") {
      const m = measure(part);
      const len = hung + part.cord + m.drop;
      const o = add(x, y - len, part.weight);
      links.push([from, o, len]);
      things.push({ o, from, hung, thing: part, ...m, phase: things.length * 2.1 });
      if (part.below) hang(part.below, o, x, y - len, m.ry);
      return;
    }
    const wl = weigh(part.left) + JOINT;
    const wr = weigh(part.right) + JOINT;
    const left = (part.span * wr) / (wl + wr);
    const right = part.span - left;
    const py = y - part.cord;
    const p = add(x, py, JOINT);
    const l = add(x - left, py - part.rise, JOINT);
    const r = add(x + right, py - part.rise, JOINT);
    links.push([from, p, part.cord], [p, l, Math.hypot(left, part.rise)], [p, r, Math.hypot(right, part.rise)], [l, r, part.span]);
    const arm: BuiltArm = { p, l, r, left, right, rise: part.rise, yaw: part.yaw, from, phase: arms.length * 1.7, onLeft: [l], onRight: [r] };
    arms.push(arm);
    const range = (start: number) => Array.from({ length: points.length - start }, (_, i) => start + i);
    let start = points.length;
    hang(part.left, l, x - left, py - part.rise);
    arm.onLeft.push(...range(start));
    start = points.length;
    hang(part.right, r, x + right, py - part.rise);
    arm.onRight.push(...range(start));
  };

  const top = layout.root.cord + layout.y;
  const anchor = add(layout.x, top, 0);
  hang(layout.root, anchor, layout.x, top);
  return { points, links, arms, things, anchor, top };
}

/** The bent wire of one arm, its balance point at the origin. */
function wire(left: number, right: number, rise: number) {
  const curve = new THREE.CatmullRomCurve3(
    [
      new THREE.Vector3(-left - 0.05, -rise + 0.07, 0),
      new THREE.Vector3(-left, -rise, 0),
      new THREE.Vector3(-left * 0.55, -rise * 0.42, 0),
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(right * 0.55, -rise * 0.42, 0),
      new THREE.Vector3(right, -rise, 0),
      new THREE.Vector3(right + 0.05, -rise + 0.07, 0),
    ],
    false,
    "centripetal"
  );
  return new THREE.TubeGeometry(curve, 72, 0.032, 8, false);
}

const UP = new THREE.Vector3(0, 1, 0);
const up = new THREE.Vector3();
const ex = new THREE.Vector3();
const ey = new THREE.Vector3();
const ez = new THREE.Vector3();
const m4 = new THREE.Matrix4();
const q1 = new THREE.Quaternion();
const q2 = new THREE.Quaternion();
const v1 = new THREE.Vector3();

type Labels = Record<MobileId, string>;

function Sculpture({
  host,
  active,
  ready,
  still,
  label,
  labels,
  onPick,
}: {
  host: RefObject<HTMLElement | null>;
  active: RefObject<MobileId>;
  ready: boolean;
  still: boolean;
  label: RefObject<HTMLElement | null>;
  labels: Labels;
  onPick: (id: MobileId) => void;
}) {
  const paint = finishes();
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height));
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  // Rounded, so a scrollbar or a phone's address bar doesn't rebuild the piece.
  const width = Math.round(aspect * VIEW * 2) / 2;

  const upright = aspect < 0.85;
  const short = size.height < 740;
  const built = useMemo(() => assemble(upright ? tall(width, short) : wide(width)), [width, upright, short]);
  const wires = useMemo(() => built.arms.map((a) => wire(a.left, a.right, a.rise)), [built]);
  useEffect(() => () => wires.forEach((w) => w.dispose()), [wires]);

  const rig = useMemo(() => {
    const r = new Rig(built.points.length);
    r.drag = 0.95;
    built.points.forEach((p, i) => r.place(i, p.x, p.y, 0, p.w));
    built.links.forEach(([a, b, len]) => r.link(a, b, len));
    return r;
  }, [built]);
  const twists = useMemo(() => built.things.map((_, i) => new Spring(still ? 0 : 1.8 * (i % 2 ? -1 : 1), 9, 1.5)), [built, still]);

  // Lowered in from above on the loader's cue, like something being hoisted.
  const hoist = useRef<Spring | null>(null);
  hoist.current ??= new Spring(still ? 0 : 9.5, 15, 4.1);
  const lowered = useRef(false);
  /** Which rig has been raised, and by how much. */
  const raised = useRef<{ rig: Rig | null; by: number }>({ rig: null, by: 0 });

  const armRefs = useRef<(THREE.Mesh | null)[]>([]);
  const armCords = useRef<(CordHandle | null)[]>([]);
  const thingRefs = useRef<(THREE.Group | null)[]>([]);
  const thingCords = useRef<(CordHandle | null)[]>([]);
  const mark = useRef<MarkHandle>(null);
  const voice = useRef(0);
  const was = useRef<MobileId | null>(null);
  const grip = useRef<Grip[]>([]);

  const hand = useHand({
    host,
    grips: () => grip.current,
    onPick: (i) => {
      const id = built.things[i]?.thing.id;
      if (id) onPick(id);
    },
    onLetGo: (i) => {
      const o = built.things[i]?.o;
      if (o === undefined) return;
      const speed = Math.hypot(rig.velocity(o, 0), rig.velocity(o, 1));
      twists[i].speed += THREE.MathUtils.clamp(rig.velocity(o, 0) * 0.55, -14, 14);
      if (built.things[i].thing.id === "brands" && speed > 3) mark.current?.scatter(Math.min(7, speed * 0.32));
    },
  });

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 1 / 20);
    const t = clock.elapsedTime;
    const h = hand.current;

    if (ready && !lowered.current) {
      lowered.current = true;
      hoist.current!.target = 0;
      hoist.current!.value = still ? 0 : 9.5;
    } else if (!ready) hoist.current!.target = still ? 0 : 9.5;
    const lift = hoist.current!.advance(dt);
    // Lowered all in one piece. Moving only the top would outrun the rest on a
    // slow frame, and the arms would turn over and tangle.
    if (raised.current.rig !== rig) raised.current = { rig, by: 0 };
    rig.shift(0, lift - raised.current.by, 0);
    raised.current.by = lift;

    // Each arm drifts round its own balance point, slowly, and never so far
    // that one thing hides another.
    for (const a of built.arms) {
      const dx = rig.x(a.r) - rig.x(a.l);
      const dz = rig.z(a.r) - rig.z(a.l);
      const yaw = Math.atan2(-dz, dx);
      const goal = a.yaw + (still ? 0 : Math.sin(t * 0.23 + a.phase) * 0.2);
      const off = Math.atan2(Math.sin(goal - yaw), Math.cos(goal - yaw));
      const span = a.left + a.right;
      // The way round, for the right-hand end; the left goes the other way.
      const nx = dz / span;
      const nz = -dx / span;
      const spin = (rig.velocity(a.r, 0) - rig.velocity(a.l, 0)) * nx + (rig.velocity(a.r, 2) - rig.velocity(a.l, 2)) * nz;
      const turn = THREE.MathUtils.clamp(off, -1.2, 1.2) * 5.2 - (spin / span) * 1.6;
      for (const i of a.onRight) rig.push(i, nx * turn * a.right, 0, nz * turn * a.right);
      for (const i of a.onLeft) rig.push(i, -nx * turn * a.left, 0, -nz * turn * a.left);
    }

    built.things.forEach((b, i) => {
      const o = b.o;
      const mine = active.current === b.thing.id;
      if (h.held === i) {
        rig.push(o, (h.hx - rig.x(o)) * 420 - rig.velocity(o, 0) * 26, (h.hy - rig.y(o)) * 420 - rig.velocity(o, 1) * 26, -rig.z(o) * 60);
        twists[i].speed += h.vx * 0.012;
      } else if (!still) {
        // A hand passing close moves the air.
        const near = Math.hypot((h.x - rig.x(o)) / (b.rx + 0.7), (h.y - rig.y(o)) / (b.ry + 0.7));
        if (h.inside && h.held === null && near < 1) {
          const f = (1 - near) * 1.5;
          rig.push(o, THREE.MathUtils.clamp(h.vx, -26, 26) * f, THREE.MathUtils.clamp(h.vy, -14, 14) * f * 0.4, -Math.abs(h.vx) * f * 0.12);
          twists[i].speed += THREE.MathUtils.clamp(h.vx, -20, 20) * f * 0.012;
        }
        rig.push(o, Math.sin(t * 0.7 + b.phase) * 0.22, 0, Math.cos(t * 0.5 + b.phase) * 0.3 + (mine ? 1.5 : 0));
      }
      // The thing the headline is naming turns to face you; the rest drift.
      const sway = b.thing.id === "websites" ? 0.2 : b.thing.id === "software" ? 0.34 : 0.42;
      twists[i].target = still ? -0.12 : mine ? 0 : Math.sin(t * 0.34 + b.phase) * sway;
    });

    if (active.current !== was.current) {
      const i = built.things.findIndex((b) => b.thing.id === active.current);
      if (was.current !== null && i >= 0 && !still) {
        // Websites turn a whole half circle to show the next one.
        twists[i].speed += active.current === "websites" ? 0.001 : 5.5;
        rig.kick(built.things[i].o, 0, 0.9, 1.4);
        if (active.current === "brands") mark.current?.scatter(1.6);
      }
      was.current = active.current;
    }
    voice.current = active.current === "assistants" && !still ? 0.35 + Math.sin(t * 7) * 0.18 + Math.sin(t * 11.3) * 0.14 : 0.04;

    rig.advance(dt);
    restHand(h, dt);

    built.arms.forEach((a, i) => {
      const px = rig.x(a.p), py = rig.y(a.p), pz = rig.z(a.p);
      armCords.current[i]?.span(rig.x(a.from), rig.y(a.from), rig.z(a.from), px, py, pz);
      const m = armRefs.current[i];
      if (!m) return;
      ex.set(rig.x(a.r) - rig.x(a.l), rig.y(a.r) - rig.y(a.l), rig.z(a.r) - rig.z(a.l)).normalize();
      ey.set(px - rig.x(a.l), py - rig.y(a.l), pz - rig.z(a.l));
      ey.addScaledVector(ex, -ey.dot(ex)).normalize();
      ez.crossVectors(ex, ey);
      m.position.set(px, py, pz);
      m.quaternion.setFromRotationMatrix(m4.makeBasis(ex, ey, ez));
    });

    const grips: Grip[] = [];
    built.things.forEach((b, i) => {
      const ox = rig.x(b.o), oy = rig.y(b.o), oz = rig.z(b.o);
      const fx = rig.x(b.from), fy = rig.y(b.from), fz = rig.z(b.from);
      up.set(fx - ox, fy - oy, fz - oz).normalize();
      const g = thingRefs.current[i];
      const turn = twists[i].advance(dt);
      if (g) {
        g.position.set(ox, oy, oz);
        q1.setFromUnitVectors(UP, up);
        q2.setFromAxisAngle(UP, turn);
        g.quaternion.copy(q1).multiply(q2);
      }
      thingCords.current[i]?.span(
        fx - up.x * b.hung, fy - up.y * b.hung, fz - up.z * b.hung,
        ox + up.x * b.drop, oy + up.y * b.drop, oz + up.z * b.drop
      );
      grips.push({ id: i, x: ox, y: oy, z: oz, rx: b.rx, ry: b.ry });
    });
    grip.current = grips;

    const tag = label.current;
    if (tag) {
      const b = h.over !== null && h.held === null ? built.things[h.over] : undefined;
      const id = b?.thing.id;
      if (b && id) {
        v1.set(rig.x(b.o), rig.y(b.o) - b.ry - 0.12, rig.z(b.o)).project(camera);
        tag.textContent = labels[id];
        tag.style.opacity = "1";
        tag.style.transform = `translate(${((v1.x + 1) / 2) * size.width}px, ${((1 - v1.y) / 2) * size.height}px) translate(-50%, 0)`;
      } else tag.style.opacity = "0";
    }
  });

  const draw = (t: Thing): ReactNode => {
    switch (t.id) {
      case "brands":
        return <Mark ref={mark} size={t.size} />;
      case "websites":
        return <Browser front={SITES.front} back={SITES.back} width={t.size} />;
      case "software":
        return <Phone height={t.size} />;
      case "assistants":
        return <Orb radius={t.size} tone="night" level={voice} />;
    }
  };

  return (
    <>
      {built.arms.map((_, i) => (
        <group key={`a${i}`}>
          <Cord ref={(c) => { armCords.current[i] = c; }} thick={0.014} />
          <mesh ref={(m) => { armRefs.current[i] = m; }} geometry={wires[i]} material={paint.navy} castShadow />
        </group>
      ))}
      {built.things.map((b, i) => (
        <group key={`t${i}`}>
          <Cord ref={(c) => { thingCords.current[i] = c; }} thick={0.012} />
          <group ref={(g) => { thingRefs.current[i] = g; }}>{draw(b.thing)}</group>
        </group>
      ))}
    </>
  );
}

export function Mobile(props: {
  host: RefObject<HTMLElement | null>;
  active: RefObject<MobileId>;
  ready: boolean;
  still: boolean;
  label: RefObject<HTMLElement | null>;
  labels: Labels;
  onPick: (id: MobileId) => void;
  fallback?: ReactNode;
}) {
  const { fallback, ...rest } = props;
  return (
    <Stage fallback={fallback}>
      <Sculpture {...rest} />
    </Stage>
  );
}
