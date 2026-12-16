"use client";

import { useEffect, useMemo, useRef, type MutableRefObject, type ReactNode, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { restHand, useHand, type Grip } from "../kit/useHand";
import { Stage, VIEW } from "../kit/Stage";
import { finishes } from "../kit/finish";
import { Proof, proofHeight } from "../objects/Proof";

/*
 * "Proof, not promises." — so the header is the proof: every site printed and
 * pegged on a line, like prints drying in a darkroom. Pull the line along and
 * they swing; let go and it runs on.
 */

export type Sheet = { slug: string; name: string; sector: string; image: string | null };

const GAP = 0.55;

function Line({
  host,
  sheets,
  still,
  top,
  onPick,
  travel,
}: {
  host: RefObject<HTMLElement | null>;
  sheets: Sheet[];
  still: boolean;
  /** How far above the middle the line runs. */
  top: number;
  onPick: (slug: string) => void;
  /** Set by the arrow buttons: how many sheets still to move along. */
  travel: MutableRefObject<number>;
}) {
  const paint = finishes();
  const aspect = useThree((s) => s.size.width / Math.max(1, s.size.height));
  const view = Math.round(aspect * VIEW * 2) / 2;
  const width = THREE.MathUtils.clamp(view * 0.235, 3.35, 5.1);
  const height = proofHeight(width);
  const step = width + GAP;
  const run = step * sheets.length;

  const groups = useRef<(THREE.Group | null)[]>([]);
  const state = useRef(sheets.map((_, i) => ({ x: 0, swing: 0, speed: 0, lift: 0, turn: 0, phase: i * 1.37 })));
  const slide = useRef({ at: 0, speed: still ? 0 : -0.35, was: 0, from: 0 });
  const grip = useRef<Grip[]>([]);

  const sag = (x: number) => top - 0.5 * (1 - Math.pow(Math.min(1, Math.abs(x) / (view * 0.56)), 2));

  const rope = useMemo(() => {
    const points = Array.from({ length: 41 }, (_, i) => {
      const x = ((i / 40) * 2 - 1) * view * 0.62;
      return new THREE.Vector3(x, top - 0.5 * (1 - Math.pow(Math.min(1, Math.abs(x) / (view * 0.56)), 2)) + 0.12, 0);
    });
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 80, 0.022, 8, false);
  }, [view, top]);
  useEffect(() => () => rope.dispose(), [rope]);

  const hand = useHand({
    host,
    grips: () => grip.current,
    onPick: (i) => onPick(sheets[i].slug),
    onGrab: () => {
      slide.current.from = slide.current.at - hand.current.x;
      slide.current.speed = 0;
    },
    onLetGo: () => {
      slide.current.speed = THREE.MathUtils.clamp(hand.current.vx, -34, 34);
    },
  });

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 1 / 24);
    const t = clock.elapsedTime;
    const h = hand.current;
    const s = slide.current;

    if (h.held !== null) {
      // The line is the hand, exactly, for as long as it is held.
      const before = s.at;
      s.at = s.from + h.x;
      s.speed = THREE.MathUtils.lerp(s.speed, (s.at - before) / dt, 0.4);
    } else {
      if (Math.abs(travel.current) > 0.001) {
        const move = travel.current * step * (1 - Math.pow(0.0025, dt));
        s.at += move;
        travel.current -= move / step;
        s.speed = move / dt;
      } else {
        const drift = still ? 0 : -0.35;
        s.speed += (drift - s.speed) * (1 - Math.pow(0.13, dt));
        s.at += s.speed * dt;
      }
    }
    const pull = THREE.MathUtils.clamp((s.speed - s.was) / dt, -90, 90);
    s.was = s.speed;

    const grips: Grip[] = [];
    state.current.forEach((p, i) => {
      // Wrapped, so the line has no end.
      let x = (((i * step + s.at) % run) + run) % run;
      if (x > run / 2) x -= run;
      x += step * 0.5 * (sheets.length % 2 === 0 ? 1 : 0);
      p.x = x;

      const over = h.over === i && h.held === null;
      const near = h.inside && h.held === null ? Math.max(0, 1 - Math.hypot((h.x - x) / (width * 0.62), (h.y - (sag(x) - height * 0.5)) / (height * 0.75))) : 0;
      const breeze = still ? 0 : Math.sin(t * 0.8 + p.phase) * 0.32;
      const force = -Math.sin(p.swing) * 13 - p.speed * 1.5 - pull * 0.19 + breeze + THREE.MathUtils.clamp(h.vx, -20, 20) * near * 0.55;
      p.speed += force * dt;
      p.swing = THREE.MathUtils.clamp(p.swing + p.speed * dt, -1.15, 1.15);
      p.lift += ((over ? 1 : 0) - p.lift) * (1 - Math.pow(0.0008, dt));
      const face = still ? 0 : Math.sin(t * 0.55 + p.phase * 2) * 0.07;
      p.turn += (face - s.speed * 0.012 - p.turn) * (1 - Math.pow(0.03, dt));

      const g = groups.current[i];
      if (!g) return;
      const away = Math.abs(x) > view * 0.5 + width;
      g.visible = !away;
      const y = sag(x);
      g.position.set(x, y, 0.1 + p.lift * 0.9);
      g.rotation.set(-p.lift * 0.06, p.turn, p.swing);
      if (!away) {
        grips.push({ id: i, x: x + Math.sin(p.swing) * height * 0.55, y: y - Math.cos(p.swing) * height * 0.55, z: 0.1 + p.lift * 0.9, rx: width / 2, ry: height / 2 });
      }
    });
    grip.current = grips;
    restHand(h, dt);
  });

  return (
    <>
      <mesh geometry={rope} material={paint.wire} castShadow />
      {sheets.map((sheet, i) => (
        <group key={sheet.slug} ref={(g) => { groups.current[i] = g; }}>
          <group position={[0, -height / 2 - 0.02, 0]}>
            <Proof width={width} image={sheet.image} name={sheet.name} sector={sheet.sector} />
          </group>
        </group>
      ))}
    </>
  );
}

export function ProofLine(props: {
  host: RefObject<HTMLElement | null>;
  sheets: Sheet[];
  still: boolean;
  top: number;
  onPick: (slug: string) => void;
  travel: MutableRefObject<number>;
  fallback?: ReactNode;
}) {
  const { fallback, ...rest } = props;
  return (
    <Stage fallback={fallback} shadow={0.22}>
      <Line {...rest} />
    </Stage>
  );
}
