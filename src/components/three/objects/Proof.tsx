"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { finishes } from "../kit/finish";
import { cover, face, picture, sized } from "../kit/pictures";
import { slab } from "../kit/shapes";

/** The captures' own shape, with a printer's margin round them. */
const IMAGE = 748 / 1600;

/** A sheet of paper: a hair of curl, so it never looks like a screen. */
function sheet(w: number, h: number) {
  const g = new THREE.PlaneGeometry(w, h, 16, 10);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) / (w / 2);
    const y = p.getY(i) / (h / 2);
    p.setZ(i, (x * x * 0.085 + (y < 0 ? y * y * 0.07 : 0)) * w * 0.28);
  }
  g.computeVertexNormals();
  return g;
}

/**
 * One printed proof: the client's live site on heavy paper, named at the foot
 * like a contact print, held by a clip.
 */
export function Proof({ width, image, name, sector }: { width: number; image: string | null; name: string; sector: string }) {
  const paint = finishes();
  const height = proofHeight(width);

  const shape = useMemo(() => sheet(width, height), [width, height]);
  const peg = useMemo(() => slab(0.18, 0.46, 0.06, 0.06, 0.018), []);
  const paper = useMemo(() => {
    const w = 1080;
    const h = Math.round(w * (height / width));
    const m = Math.round(w * 0.035);
    const ih = Math.round((w - m * 2) * IMAGE);
    const map = picture(
      w,
      h,
      (c, [img]) => {
        c.fillStyle = "#ffffff";
        c.fillRect(0, 0, w, h);
        c.fillStyle = "#e6ebf4";
        c.fillRect(m, m, w - m * 2, ih);
        if (img) cover(c, img, m, m, w - m * 2, ih);
        c.textBaseline = "middle";
        const y = m + ih + (h - m - ih) / 2 + 2;
        c.fillStyle = "#081d38";
        c.font = face(600, 50);
        c.textAlign = "left";
        c.fillText(name, m + 2, y);
        c.fillStyle = "rgba(8,29,56,.62)";
        c.font = face(400, 34);
        c.textAlign = "right";
        c.fillText(sector, w - m - 2, y + 4);
      },
      image ? [sized(image, 1080)] : []
    );
    return new THREE.MeshStandardMaterial({
      map,
      emissive: "#ffffff",
      emissiveMap: map,
      emissiveIntensity: 0.9,
      color: "#2b2b2b",
      roughness: 0.85,
      side: THREE.DoubleSide,
      toneMapped: false,
      envMapIntensity: 0.55,
    });
  }, [image, name, sector, width, height]);

  useEffect(
    () => () => {
      paper.map?.dispose();
      paper.dispose();
    },
    [paper]
  );
  useEffect(() => () => shape.dispose(), [shape]);

  return (
    <group>
      <mesh geometry={shape} material={paper} castShadow />
      {/* The clip: two jaws and a spring. */}
      <group position={[0, height / 2 + 0.04, 0.03]}>
        <mesh geometry={peg} material={paint.orange} castShadow position={[0, 0, 0.04]} rotation-x={0.05} />
        <mesh geometry={peg} material={paint.orange} castShadow position={[0, 0, -0.04]} rotation-x={-0.05} />
        <mesh material={paint.steel} rotation-z={Math.PI / 2} position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.055, 0.055, 0.2, 14]} />
        </mesh>
      </group>
    </group>
  );
}

export const proofHeight = (width: number) => width * (0.035 * 2 + (1 - 0.07) * IMAGE + 0.095);
