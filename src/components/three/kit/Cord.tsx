"use client";

import { forwardRef, useImperativeHandle, useRef } from "react";
import * as THREE from "three";
import { finishes } from "./finish";

export type CordHandle = { span: (ax: number, ay: number, az: number, bx: number, by: number, bz: number) => void };

const UP = new THREE.Vector3(0, 1, 0);
const dir = new THREE.Vector3();

/** A taut thread between two moving points. */
export const Cord = forwardRef<CordHandle, { thick?: number; material?: THREE.Material }>(function Cord(
  { thick = 0.012, material },
  ref
) {
  const mesh = useRef<THREE.Mesh>(null);
  useImperativeHandle(ref, () => ({
    span(ax, ay, az, bx, by, bz) {
      const m = mesh.current;
      if (!m) return;
      dir.set(bx - ax, by - ay, bz - az);
      const len = dir.length() || 1e-5;
      m.position.set((ax + bx) / 2, (ay + by) / 2, (az + bz) / 2);
      m.quaternion.setFromUnitVectors(UP, dir.divideScalar(len));
      m.scale.set(thick, len, thick);
    },
  }));
  return (
    <mesh ref={mesh} material={material ?? finishes().wire} castShadow>
      <cylinderGeometry args={[1, 1, 1, 6, 1]} />
    </mesh>
  );
});
