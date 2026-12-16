"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Spring } from "../kit/rig";
import { restHand, useHand, type Grip } from "../kit/useHand";
import { Stage } from "../kit/Stage";
import { useSpot } from "../kit/useSpot";
import { loadImage, picture } from "../kit/pictures";
import { Laptop, LAPTOP_W } from "../objects/Laptop";

/*
 * The dashboards, on a laptop that opens as you reach it. Choosing another
 * page sweeps the screen across with the same line of light the free audit
 * uses.
 */

const shot = (src: string) =>
  picture(
    1600,
    1000,
    (c, [img]) => {
      c.fillStyle = "#f2f5f5";
      c.fillRect(0, 0, 1600, 1000);
      if (img) c.drawImage(img, 0, 0, 1600, 1000);
    },
    [src]
  );

function Desk({
  host,
  spot,
  image,
  all,
  still,
}: {
  host: RefObject<HTMLElement | null>;
  spot: RefObject<HTMLElement | null>;
  image: string;
  /** Every picture that could be asked for, fetched once the laptop is up. */
  all: string[];
  still: boolean;
}) {
  const place = useSpot(host, spot);
  const body = useRef<THREE.Group>(null);
  const made = useRef(new Map<string, THREE.CanvasTexture>());
  const get = (src: string) => {
    let t = made.current.get(src);
    if (!t) {
      t = shot(src);
      made.current.set(src, t);
    }
    return t;
  };
  const [pair, setPair] = useState(() => ({ from: image, to: image }));
  const scan = useRef(1);
  const line = useRef(0);
  const running = useRef(false);
  const open = useRef(still ? 1 : 0);
  const lid = useRef(new Spring(still ? 1 : 0, 24, 8.2));
  const turn = useRef(new Spring(still ? -0.16 : -1.1, 30, 8));
  const lean = useRef({ x: 0, y: 0 });
  const grip = useRef<Grip[]>([]);

  useEffect(() => {
    if (image === pair.to) return;
    setPair({ from: pair.to, to: image });
    scan.current = still ? 1 : 0;
    running.current = !still;
  }, [image, pair.to, still]);

  useEffect(() => {
    const idle = window.setTimeout(() => all.forEach((src) => void loadImage(src).catch(() => {})), 1200);
    return () => window.clearTimeout(idle);
  }, [all]);

  useEffect(() => {
    const kept = made.current;
    return () => kept.forEach((t) => t.dispose());
  }, []);

  const from = useMemo(() => get(pair.from), [pair.from]); // eslint-disable-line react-hooks/exhaustive-deps
  const to = useMemo(() => get(pair.to), [pair.to]); // eslint-disable-line react-hooks/exhaustive-deps

  const hand = useHand({
    host,
    grips: () => grip.current,
    onGrab: () => {
      turn.current.speed = 0;
    },
    onLetGo: () => {
      turn.current.speed = THREE.MathUtils.clamp(hand.current.vx * 0.12, -5, 5);
    },
  });

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 1 / 24);
    const p = place.current;
    const g = body.current;
    if (!g || !p.ready) return;
    const t = clock.elapsedTime;
    const h = hand.current;
    const s = Math.min(p.w / (LAPTOP_W * 1.2), p.h / 5.2, 2);

    lid.current.target = 1;
    open.current = lid.current.advance(dt);

    if (running.current) {
      scan.current = Math.min(1, scan.current + dt * 1.75);
      if (scan.current >= 1) running.current = false;
    }
    line.current = running.current ? 1 : 0;

    if (h.held === 0) turn.current.value = THREE.MathUtils.clamp(turn.current.value + h.vx * dt * 0.16, -1.25, 1.1);
    else {
      turn.current.target = -0.16;
      turn.current.advance(dt);
    }
    const want = h.inside && h.mouse && h.held === null ? { x: (h.x - p.x) * 0.02, y: (h.y - p.y) * 0.018 } : { x: 0, y: 0 };
    lean.current.x += (want.x - lean.current.x) * (1 - Math.pow(0.03, dt));
    lean.current.y += (want.y - lean.current.y) * (1 - Math.pow(0.03, dt));

    g.position.set(p.x, p.y + 0.5 * s + (still ? 0 : Math.sin(t * 0.8) * 0.04), 0.9);
    g.rotation.set(0.16 - lean.current.y, turn.current.value + lean.current.x, 0);
    g.scale.setScalar(s);
    grip.current = [{ id: 0, x: p.x, y: p.y, z: 0.9, rx: (LAPTOP_W / 2) * s, ry: 2.3 * s }];
    restHand(h, dt);
  });

  return (
    <group ref={body}>
      <Laptop from={from} to={to} scan={scan} line={line} open={open} />
    </group>
  );
}

export function Screens(props: {
  host: RefObject<HTMLElement | null>;
  spot: RefObject<HTMLElement | null>;
  image: string;
  all: string[];
  still: boolean;
  fallback?: ReactNode;
}) {
  const { fallback, ...rest } = props;
  return (
    <Stage fallback={fallback} shadow={0.22}>
      <Desk {...rest} />
    </Stage>
  );
}
