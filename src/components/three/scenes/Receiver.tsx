"use client";

import { useEffect, useMemo, useRef, type ReactNode, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Rig, Spring } from "../kit/rig";
import { restHand, useHand, type Grip } from "../kit/useHand";
import { Stage, VIEW } from "../kit/Stage";
import { useSpot } from "../kit/useSpot";
import { finishes } from "../kit/finish";
import { Handset, HANDSET } from "../objects/Handset";

/*
 * The contact page's object: a telephone receiver off the hook, swinging on
 * its cord. The cord is a real spring, so pulling the receiver down and
 * letting go does what it should.
 */

const TURNS = 30;
/** Turned so the earpiece looks past you rather than away. */
const REST = 2.12;
const UP = new THREE.Vector3(0, 1, 0);
const up = new THREE.Vector3();
const q1 = new THREE.Quaternion();
const q2 = new THREE.Quaternion();

/** The coil, rebuilt each frame to the length it has been stretched to. */
function makeCoil(ring = 7) {
  const steps = TURNS * 16;
  const g = new THREE.BufferGeometry();
  const count = (steps + 1) * ring;
  g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  g.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  const index: number[] = [];
  for (let i = 0; i < steps; i++)
    for (let j = 0; j < ring; j++) {
      const a = i * ring + j;
      const b = i * ring + ((j + 1) % ring);
      index.push(a, a + ring, b, b, a + ring, b + ring);
    }
  g.setIndex(index);

  const pos = g.attributes.position as THREE.BufferAttribute;
  const nor = g.attributes.normal as THREE.BufferAttribute;
  return {
    geometry: g,
    /** Along y, centred, `len` long. */
    draw(len: number, radius: number, wire: number) {
      const pitch = len / (TURNS * Math.PI * 2);
      for (let i = 0; i <= steps; i++) {
        const k = i / steps;
        const a = k * TURNS * Math.PI * 2;
        const ease = Math.min(1, Math.min(k, 1 - k) * 20);
        const r = radius * ease;
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        // Out from the middle, and across the wire.
        const tl = Math.hypot(r, pitch);
        const bx = (sa * pitch) / tl;
        const by = r / tl;
        const bz = (-ca * pitch) / tl;
        for (let j = 0; j < ring; j++) {
          const b = (j / ring) * Math.PI * 2;
          const cb = Math.cos(b);
          const sb = Math.sin(b);
          const nx = ca * cb + bx * sb;
          const ny = by * sb;
          const nz = sa * cb + bz * sb;
          const n = i * ring + j;
          pos.setXYZ(n, ca * r + nx * wire, (k - 0.5) * len + ny * wire, sa * r + nz * wire);
          nor.setXYZ(n, nx, ny, nz);
        }
      }
      pos.needsUpdate = true;
      nor.needsUpdate = true;
    },
  };
}

function Phone({
  host,
  spot,
  still,
  onPick,
}: {
  host: RefObject<HTMLElement | null>;
  spot: RefObject<HTMLElement | null>;
  still: boolean;
  onPick: () => void;
}) {
  const paint = finishes();
  const place = useSpot(host, spot);
  const body = useRef<THREE.Group>(null);
  const cord = useRef<THREE.Mesh>(null);
  const coil = useMemo(() => makeCoil(), []);
  useEffect(() => () => coil.geometry.dispose(), [coil]);

  // The cord's top, the mouthpiece end, and the weight further down.
  const rig = useMemo(() => {
    const r = new Rig(3);
    r.drag = 0.8;
    return r;
  }, []);
  const set = useRef("");
  const rigLinked = useRef(false);
  const twist = useRef<Spring | null>(null);
  if (!twist.current) {
    twist.current = new Spring(still ? REST : REST - 3, 7, 1.5);
    twist.current.target = REST;
  }
  const grip = useRef<Grip[]>([]);

  const hand = useHand({
    host,
    grips: () => grip.current,
    onPick: () => {
      rig.kick(2, 2.5, 6, 2);
      twist.current!.speed += 7;
      onPick();
    },
    onLetGo: () => {
      twist.current!.speed += THREE.MathUtils.clamp(rig.velocity(2, 0) * 0.45, -10, 10);
    },
  });

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 1 / 24);
    const p = place.current;
    if (!p.ready) return;
    const t = clock.elapsedTime;
    const h = hand.current;
    const s = Math.min(p.h / (HANDSET + 1.7), p.w / 2.5, 1.5);
    const span = HANDSET * s;
    const lead = 0.74 * s;
    const top = VIEW / 2 + 1.2;
    const hang = p.y + span / 2 + lead;
    const key = `${p.x.toFixed(1)}:${hang.toFixed(1)}:${s.toFixed(2)}`;
    if (key !== set.current) {
      const lift = set.current || still ? 0 : 7;
      set.current = key;
      rig.place(0, p.x, top, 0, 0);
      rig.place(1, p.x, hang + lift, 0, 0.5);
      rig.place(2, p.x, hang - lead - span * 0.5 + lift, 0, 1.6);
      if (rigLinked.current) rig.setLength(0, lead + span * 0.5);
      else {
        rig.link(1, 2, lead + span * 0.5);
        rigLinked.current = true;
      }
    }

    // The cord: no push, only pull, and it is already stretched a little.
    const dx = rig.x(0) - rig.x(1);
    const dy = rig.y(0) - rig.y(1);
    const dz = rig.z(0) - rig.z(1);
    const len = Math.hypot(dx, dy, dz) || 1e-4;
    const rest = top - hang - 1.05;
    const stretch = Math.max(0, len - rest);
    const k = (rig.gravity * 2.1) / 0.5 / 1.05;
    const speed = (rig.velocity(1, 0) * dx + rig.velocity(1, 1) * dy + rig.velocity(1, 2) * dz) / len;
    const f = stretch * k - (stretch > 0 ? speed * 3.4 : 0);
    rig.push(1, (dx / len) * f, (dy / len) * f, (dz / len) * f);

    if (h.held === 0) {
      rig.push(2, (h.hx - rig.x(2)) * 300 - rig.velocity(2, 0) * 22, (h.hy - rig.y(2)) * 300 - rig.velocity(2, 1) * 22, (0.5 - rig.z(2)) * 80 - rig.velocity(2, 2) * 12);
      twist.current!.speed += h.vx * 0.01;
    } else if (!still) {
      const near = Math.hypot((h.x - rig.x(2)) / (1.2 * s), (h.y - rig.y(2)) / (2.4 * s));
      if (h.inside && near < 1) {
        rig.push(2, THREE.MathUtils.clamp(h.vx, -24, 24) * (1 - near) * 1.6, THREE.MathUtils.clamp(h.vy, -12, 12) * (1 - near) * 0.4, 0);
        twist.current!.speed += THREE.MathUtils.clamp(h.vx, -18, 18) * (1 - near) * 0.014;
      }
      rig.push(2, Math.sin(t * 0.75) * 0.4, 0, Math.cos(t * 0.55) * 0.35);
      twist.current!.target = REST + Math.sin(t * 0.32) * 0.34;
    }
    rig.advance(dt);
    restHand(h, dt);

    up.set(rig.x(1) - rig.x(2), rig.y(1) - rig.y(2), rig.z(1) - rig.z(2)).normalize();
    const g = body.current;
    if (g) {
      g.visible = true;
      g.position.set(rig.x(2), rig.y(2), rig.z(2));
      q1.setFromUnitVectors(UP, up);
      q2.setFromAxisAngle(UP, twist.current!.advance(dt));
      g.quaternion.copy(q1).multiply(q2);
      g.scale.setScalar(s);
    }
    const c = cord.current;
    if (c) {
      const ax = rig.x(0), ay = rig.y(0), az = rig.z(0);
      const bx = rig.x(1), by = rig.y(1), bz = rig.z(1);
      const l = Math.hypot(ax - bx, ay - by, az - bz);
      c.visible = true;
      c.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
      up.set(ax - bx, ay - by, az - bz).normalize();
      c.quaternion.setFromUnitVectors(UP, up);
      // A stretched coil gets thinner.
      coil.draw(l, 0.17 * s * THREE.MathUtils.clamp(1.12 - stretch * 0.1, 0.6, 1.2), 0.036 * s);
    }
    grip.current = [{ id: 0, x: rig.x(2), y: rig.y(2), z: rig.z(2), rx: 0.85 * s, ry: (HANDSET / 2 + 0.7) * s }];
  });

  return (
    <>
      <mesh ref={cord} geometry={coil.geometry} material={paint.navy} castShadow frustumCulled={false} visible={false} />
      <group ref={body} visible={false}>
        <Handset />
      </group>
    </>
  );
}

export function Receiver(props: {
  host: RefObject<HTMLElement | null>;
  spot: RefObject<HTMLElement | null>;
  still: boolean;
  onPick: () => void;
  fallback?: ReactNode;
}) {
  const { fallback, ...rest } = props;
  return (
    <Stage fallback={fallback} shadow={0.22}>
      <Phone {...rest} />
    </Stage>
  );
}
