"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { finishes, screen } from "../kit/finish";
import { cover, face, picture, rounded, sized } from "../kit/pictures";
import { roundPlane, slab } from "../kit/shapes";

/** The captures are 1600x748; the bar across the top adds 92. */
export const BROWSER_RATIO = (748 + 92) / 1600;

function page(src: string, address: string) {
  const w = 1280;
  const h = Math.round(w * BROWSER_RATIO);
  const bar = Math.round((92 / 1600) * w);
  return picture(
    w,
    h,
    (c, [img]) => {
      c.fillStyle = "#ffffff";
      c.fillRect(0, 0, w, h);
      if (img) cover(c, img, 0, bar, w, h - bar);
      else {
        c.fillStyle = "#e6ebf4";
        c.fillRect(0, bar, w, h - bar);
      }
      ["#f04e23", "#081d38", "#b9c5d8"].forEach((color, i) => {
        c.fillStyle = color;
        c.beginPath();
        c.arc(40 + i * 30, bar / 2 + 2, 8.5, 0, Math.PI * 2);
        c.fill();
      });
      c.fillStyle = "#eef2f8";
      rounded(c, w / 2 - 230, bar / 2 - 17, 460, 38, 19);
      c.fill();
      c.fillStyle = "#42526b";
      c.font = face(500, 21);
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(address, w / 2, bar / 2 + 3);
    },
    [sized(src, 1200)]
  );
}

/**
 * A browser window you could pick up: a white slab with a client's live site
 * on the front, and another one on the back for when it spins round.
 */
export function Browser({
  front,
  back,
  width = 4,
}: {
  front: { image: string; address: string };
  back?: { image: string; address: string };
  width?: number;
}) {
  const paint = finishes();
  const height = width * BROWSER_RATIO;
  const depth = 0.16;
  const rear = back ?? front;

  const shape = useMemo(() => {
    const pad = 0.07;
    return {
      // Rounded right through: a flat side wall this thin flickers at the edge.
      body: slab(width + pad * 2, height + pad * 2, depth, 0.21, depth * 0.48),
      face: roundPlane(width, height, 0.14),
    };
  }, [width, height]);

  // Kept apart, so one side can be changed while the other is being looked at.
  const artFront = useMemo(() => screen(page(front.image, front.address)), [front.image, front.address]);
  const artBack = useMemo(() => screen(page(rear.image, rear.address)), [rear.image, rear.address]);
  useEffect(
    () => () => {
      artFront.map?.dispose();
      artFront.dispose();
    },
    [artFront]
  );
  useEffect(
    () => () => {
      artBack.map?.dispose();
      artBack.dispose();
    },
    [artBack]
  );

  return (
    <group>
      <mesh geometry={shape.body} material={paint.white} castShadow />
      <mesh geometry={shape.face} material={artFront} position-z={depth / 2 + 0.004} />
      <mesh geometry={shape.face} material={paint.glass} position-z={depth / 2 + 0.008} />
      <group rotation-y={Math.PI}>
        <mesh geometry={shape.face} material={artBack} position-z={depth / 2 + 0.004} />
        <mesh geometry={shape.face} material={paint.glass} position-z={depth / 2 + 0.008} />
      </group>
      {/* The eye the cord is tied through. */}
      <mesh position={[0, height / 2 + 0.16, 0]} material={paint.steel} castShadow>
        <torusGeometry args={[0.1, 0.022, 10, 24]} />
      </mesh>
    </group>
  );
}

/** The same window laid flat, for scenes that only need its picture. */
export const browserPicture = (src: string, address: string): THREE.Texture => page(src, address);
