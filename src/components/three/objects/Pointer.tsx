"use client";

import { useMemo } from "react";
import { polygon, solid } from "../kit/shapes";
import { finishes } from "../kit/finish";

/** The arrow everyone knows, cut thick enough to hold. */
const ARROW = [-0.34, 0.5, -0.34, -0.42, -0.11, -0.21, 0.05, -0.55, 0.2, -0.48, 0.05, -0.15, 0.36, -0.13];

export function Pointer({ size = 1 }: { size?: number }) {
  const paint = finishes();
  const shape = useMemo(
    () => ({
      edge: solid(polygon(ARROW, 1.14), 0.2, 0.03, { crease: 0.4 }),
      face: solid(polygon(ARROW, 0.94), 0.27, 0.03, { crease: 0.4 }),
    }),
    []
  );
  return (
    <group scale={size}>
      <mesh geometry={shape.edge} material={paint.navy} castShadow />
      <mesh geometry={shape.face} material={paint.white} position={[-0.008, 0.012, 0]} castShadow />
    </group>
  );
}
