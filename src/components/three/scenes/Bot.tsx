"use client";

import { useRef, type MutableRefObject, type ReactNode, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { restHand, useHand, type Grip } from "../kit/useHand";
import { Stage } from "../kit/Stage";
import { useSpot } from "../kit/useSpot";
import { PixelBot, type BotMood, type BotTone } from "../objects/PixelBot";

/*
 * An assistant on her own: the pixel face, which looks at you, can be picked
 * up and thrown (she is dizzy for a moment if you throw her hard), and smiles
 * when tapped.
 */

function Face({
  host,
  spot,
  tone,
  level,
  extra,
  still,
  onTap,
}: {
  host: RefObject<HTMLElement | null>;
  spot: RefObject<HTMLElement | null>;
  tone: BotTone;
  level: MutableRefObject<number>;
  extra: number;
  still: boolean;
  onTap?: () => void;
}) {
  const place = useSpot(host, spot);
  const body = useRef<THREE.Group>(null);
  const at = useRef({ x: 0, y: 0, vx: 0, vy: 0, set: false });
  const look = useRef({ x: 0, y: 0 });
  const mood = useRef<BotMood>({ happy: 0, dizzy: 0 });
  const grip = useRef<Grip[]>([]);

  const hand = useHand({
    host,
    grips: () => grip.current,
    onPick: () => {
      mood.current.happy = 1.4;
      onTap?.();
    },
    onLetGo: () => {
      const vx = THREE.MathUtils.clamp(hand.current.vx, -26, 26);
      const vy = THREE.MathUtils.clamp(hand.current.vy, -26, 26);
      at.current.vx = vx;
      at.current.vy = vy;
      if (Math.hypot(vx, vy) > 9) mood.current.dizzy = 1.6;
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
    // Two units wide as built; fill the spot, with room for her loose squares.
    const s = Math.min(p.w, p.h) / 2 / (extra > 0 ? 2.1 : 1.85);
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
    g.scale.setScalar(s);
    // Spun a little by the throw.
    g.rotation.z += (THREE.MathUtils.clamp(-a.vx * 0.02, -0.5, 0.5) - g.rotation.z) * (1 - Math.pow(0.01, dt));

    const want = h.inside && !still ? { x: THREE.MathUtils.clamp((h.x - a.x) / (3 * s), -1, 1), y: THREE.MathUtils.clamp((h.y - a.y) / (3 * s), -1, 1) } : { x: 0, y: 0 };
    look.current.x += (want.x - look.current.x) * (1 - Math.pow(0.01, dt));
    look.current.y += (want.y - look.current.y) * (1 - Math.pow(0.01, dt));

    grip.current = [{ id: 0, x: a.x, y: a.y, z: 0, rx: s * 1.05, ry: s * 0.95 }];
    restHand(h, dt);
  });

  return (
    <group ref={body}>
      <PixelBot tone={tone} level={level} look={look} mood={mood} extra={extra} still={still} />
    </group>
  );
}

export function Bot(props: {
  host: RefObject<HTMLElement | null>;
  spot: RefObject<HTMLElement | null>;
  tone: BotTone;
  level: MutableRefObject<number>;
  /** More loose squares around her. */
  rings?: boolean;
  still: boolean;
  onTap?: () => void;
  /** On a white ground she throws a shadow. */
  wall?: boolean;
  fallback?: ReactNode;
}) {
  const { fallback, wall = false, rings = false, ...rest } = props;
  return (
    // The studio light either way: her paint needs something to reflect.
    <Stage fallback={fallback} wall={wall}>
      <Face {...rest} extra={rings ? 18 : 0} />
    </Stage>
  );
}
