"use client";

import { forwardRef, useImperativeHandle, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { BRACKET, G, HOLES, PIXELS } from "../markShape";
import { polygon, solid } from "../kit/shapes";
import { finishes } from "../kit/finish";

export type MarkHandle = {
  /** Knock the loose squares off; they find their own way back. */
  scatter: (force: number) => void;
};

const DEPTH = 0.2;

/**
 * The Imsuya mark as a solid object, cut from the official artwork. The seven
 * squares breaking away from the G are separate pieces: shake the mark and
 * they come loose, then settle back into the logo.
 */
export const Mark = forwardRef<MarkHandle, { size?: number }>(function Mark({ size = 1 }, ref) {
  const paint = finishes();

  const { bracket, letter, squares } = useMemo(() => {
    const g = polygon(G);
    for (const [x, y, s] of HOLES) {
      const h = s / 2;
      const hole = new THREE.Path();
      hole.moveTo(x - h, y - h);
      hole.lineTo(x - h, y + h);
      hole.lineTo(x + h, y + h);
      hole.lineTo(x + h, y - h);
      hole.closePath();
      g.holes.push(hole);
    }
    return {
      bracket: solid(polygon(BRACKET), DEPTH, 0.012, { steps: 3, crease: 0.5 }),
      letter: solid(g, DEPTH, 0.012, { steps: 3, crease: 0.5 }),
      squares: PIXELS.map(([, , s]) => new RoundedBoxGeometry(s, s, DEPTH * 0.92, 3, 0.012)),
    };
  }, []);

  const boxes = useRef<(THREE.Mesh | null)[]>([]);
  const loose = useRef(PIXELS.map(() => ({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: 0, vr: 0 })));

  useImperativeHandle(ref, () => ({
    scatter(force) {
      loose.current.forEach((p, i) => {
        const [x, y] = PIXELS[i];
        // Outward from the G, with a spread that differs per square.
        const a = Math.atan2(y, x) + Math.sin(i * 12.9898) * 0.7;
        const f = force * (0.6 + Math.abs(Math.sin(i * 78.233)) * 0.8);
        p.vx += Math.cos(a) * f;
        p.vy += Math.sin(a) * f;
        p.vz += Math.cos(i * 37.7) * f * 0.7;
        p.vr += Math.sin(i * 4.1) * f * 3;
      });
    },
  }));

  useFrame((_, delta) => {
    const dt = Math.min(delta, 1 / 30);
    loose.current.forEach((p, i) => {
      p.vx += (-p.x * 46 - p.vx * 5) * dt;
      p.vy += (-p.y * 46 - p.vy * 5) * dt;
      p.vz += (-p.z * 46 - p.vz * 5) * dt;
      p.vr += (-p.r * 40 - p.vr * 5) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.r += p.vr * dt;
      const m = boxes.current[i];
      if (!m) return;
      m.position.set(PIXELS[i][0] + p.x, PIXELS[i][1] + p.y, p.z);
      m.rotation.set(p.r * 0.6, p.r * 0.4, p.r);
    });
  });

  return (
    <group scale={size}>
      <mesh geometry={bracket} material={paint.navy} castShadow />
      <mesh geometry={letter} material={paint.orange} castShadow />
      {squares.map((g, i) => (
        <mesh
          key={i}
          ref={(m) => {
            boxes.current[i] = m;
          }}
          geometry={g}
          material={paint.orange}
          position={[PIXELS[i][0], PIXELS[i][1], 0]}
          castShadow
        />
      ))}
    </group>
  );
});
