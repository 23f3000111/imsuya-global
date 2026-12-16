"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { finishes } from "../kit/finish";
import { solid } from "../kit/shapes";

/** Middle of the earpiece to middle of the mouthpiece. */
export const HANDSET = 3.3;

/** One end of the receiver: a cup turned on a lathe. */
function cup() {
  const p = [
    [0, 0], [0.5, 0], [0.585, 0.02], [0.62, 0.07], [0.625, 0.16], [0.6, 0.34], [0.54, 0.5], [0.42, 0.62], [0.24, 0.68], [0, 0.69],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const smooth = new THREE.SplineCurve(p.slice(1)).getPoints(40);
  return new THREE.LatheGeometry([p[0], ...smooth], 64);
}

/** The grip: an oval bar that bows away from the face. */
function bar() {
  const half = HANDSET / 2;
  const path = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, half - 0.02, 0.1),
    new THREE.Vector3(0, half - 0.42, 0.45),
    new THREE.Vector3(0, half - 0.95, 0.62),
    new THREE.Vector3(0, 0, 0.68),
    new THREE.Vector3(0, -half + 0.95, 0.62),
    new THREE.Vector3(0, -half + 0.42, 0.45),
    new THREE.Vector3(0, -half + 0.02, 0.1),
  ]);
  const rings = 64;
  const round = 28;
  const pos: number[] = [];
  const index: number[] = [];
  const t = new THREE.Vector3();
  const c = new THREE.Vector3();
  const X = new THREE.Vector3(1, 0, 0);
  const n = new THREE.Vector3();
  for (let i = 0; i <= rings; i++) {
    const k = i / rings;
    path.getPoint(k, c);
    path.getTangent(k, t);
    n.crossVectors(t, X).normalize();
    const end = Math.pow(Math.abs(k - 0.5) * 2, 3);
    const w = 0.3 + end * 0.14;
    const d = 0.23 + end * 0.08;
    for (let j = 0; j < round; j++) {
      const a = (j / round) * Math.PI * 2;
      // A rounded rectangle rather than a circle, so it looks moulded.
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const sx = Math.sign(ca) * Math.pow(Math.abs(ca), 0.72) * w;
      const sn = Math.sign(sa) * Math.pow(Math.abs(sa), 0.72) * d;
      pos.push(c.x + sx, c.y + n.y * sn, c.z + n.z * sn);
      if (i < rings) {
        const p = i * round + j;
        const q = i * round + ((j + 1) % round);
        index.push(p, p + round, q, q, p + round, q + round);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(index);
  g.computeVertexNormals();
  return g;
}

/** The little holes sound comes through. */
function holes(rows: number) {
  const list: [number, number][] = [[0, 0]];
  for (let r = 1; r <= rows; r++) {
    const n = r * 6;
    for (let i = 0; i < n; i++) list.push([Math.cos((i / n) * Math.PI * 2) * r * 0.13, Math.sin((i / n) * Math.PI * 2) * r * 0.13]);
  }
  return list;
}

/** A telephone receiver, hanging by its cord from the mouthpiece end. */
export function Handset() {
  const paint = finishes();
  const shape = useMemo(() => {
    const disc = new THREE.Shape();
    disc.absarc(0, 0, 0.47, 0, Math.PI * 2, false);
    return { cup: cup(), bar: bar(), face: solid(disc, 0.06, 0.025, { curve: 48 }), hole: new THREE.CircleGeometry(0.032, 16) };
  }, []);
  const dots = useMemo(() => new THREE.MeshBasicMaterial({ color: "#020a16", toneMapped: false }), []);
  const half = HANDSET / 2;

  return (
    <group>
      <mesh geometry={shape.bar} material={paint.orange} castShadow />
      {[half, -half].map((y, i) => (
        <group key={y} position={[0, y, -0.16]} rotation-x={Math.PI / 2}>
          <mesh geometry={shape.cup} material={paint.orange} castShadow />
          <group rotation-x={Math.PI / 2} position={[0, -0.012, 0]}>
            <mesh geometry={shape.face} material={paint.navy} />
            {holes(i === 0 ? 2 : 1).map(([x, z], n) => (
              <mesh key={n} geometry={shape.hole} material={dots} position={[x, z, 0.033]} />
            ))}
          </group>
        </group>
      ))}
      {/* Where the cord goes in. */}
      <mesh material={paint.navy} position={[0, half + 0.62, 0.02]} castShadow>
        <cylinderGeometry args={[0.07, 0.1, 0.26, 20]} />
      </mesh>
    </group>
  );
}
