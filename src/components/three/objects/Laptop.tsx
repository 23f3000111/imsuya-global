"use client";

import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { finishes } from "../kit/finish";
import { picture, rounded } from "../kit/pictures";
import { roundPlane, slab } from "../kit/shapes";

export const LAPTOP_W = 5.3;
const LID = 3.5;
const DEPTH = 3.65;
const BASE = 0.17;
const GLASS_W = LAPTOP_W - 0.22;
const GLASS_H = GLASS_W * (900 / 1440);

/** A keyboard, drawn once: rows of keys on the deck. */
function keys() {
  return picture(1024, 430, (c) => {
    c.fillStyle = "#0a0f18";
    rounded(c, 0, 0, 1024, 430, 22);
    c.fill();
    const rows = [14, 14, 13, 12, 11];
    const h = 66;
    const g = 9;
    rows.forEach((n, r) => {
      const first = r === 2 ? 1.5 : r === 3 ? 1.9 : r === 4 ? 2.5 : 1;
      const units = n - 2 + first * 2;
      const w = (1024 - 28 - g * (n - 1)) / units;
      let x = 14;
      for (let i = 0; i < n; i++) {
        const kw = i === 0 || i === n - 1 ? w * first : w;
        c.fillStyle = "#1b2433";
        rounded(c, x, 14 + r * (h + g), kw, h, 10);
        c.fill();
        x += kw + g;
      }
    });
    const y = 14 + 5 * (h + g);
    let x = 14;
    for (const u of [1.1, 1.1, 1.1, 1.4, 5.6, 1.4, 1.1, 1.1, 1.1]) {
      const kw = ((1024 - 28 - g * 8) / 15) * u;
      c.fillStyle = "#1b2433";
      rounded(c, x, y, kw, 36, 10);
      c.fill();
      x += kw + g;
    }
  });
}

const VERTEX = /* glsl */ `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`;
/** Two pictures and a line of light that travels between them. */
const FRAGMENT = /* glsl */ `
uniform sampler2D uA; uniform sampler2D uB; uniform float uScan; uniform float uLine; uniform float uOn; uniform vec3 uGlow;
varying vec2 vUv;
void main(){
  vec4 a=texture2D(uA,vUv); vec4 b=texture2D(uB,vUv);
  float d=vUv.x-uScan;
  vec3 col=mix(b.rgb,a.rgb,smoothstep(-.0012,.0012,d));
  float beam=exp(-abs(d)*170.)+exp(-abs(d)*22.)*.42*step(0.,d);
  col=mix(col,uGlow,clamp(beam*uLine,0.,1.));
  col+=vec3(1.)*exp(-abs(d)*620.)*.8*uLine;
  col*=uOn;
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
}`;

/**
 * A laptop, open as far as `open` says (0 shut, 1 in use). Its screen holds
 * two pictures; `scan` (0 to 1) is how far the line between them has gone.
 */
export function Laptop({
  from,
  to,
  scan,
  line,
  open,
}: {
  from: THREE.Texture;
  to: THREE.Texture;
  scan: MutableRefObject<number>;
  /** How brightly the line shows. */
  line: MutableRefObject<number>;
  open?: MutableRefObject<number>;
}) {
  const paint = finishes();
  const lid = useRef<THREE.Group>(null);

  const metal = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: "#d3d8e0", metalness: 0.55, roughness: 0.38, envMapIntensity: 0.9, clearcoat: 0.2, clearcoatRoughness: 0.4 }),
    []
  );
  const shape = useMemo(
    () => ({
      base: slab(LAPTOP_W, DEPTH, BASE, 0.26, 0.05),
      lid: slab(LAPTOP_W, LID, 0.1, 0.24, 0.045),
      bezel: roundPlane(LAPTOP_W - 0.07, LID - 0.07, 0.21),
      glass: roundPlane(GLASS_W, GLASS_H, 0.1),
      pad: roundPlane(1.7, 1.02, 0.07),
      keys: roundPlane(LAPTOP_W * 0.84, LAPTOP_W * 0.84 * (430 / 1024), 0.09),
    }),
    []
  );
  const deck = useMemo(() => new THREE.MeshBasicMaterial({ map: keys(), toneMapped: false }), []);
  const pad = useMemo(() => new THREE.MeshStandardMaterial({ color: "#c3c9d3", roughness: 0.35, metalness: 0.4 }), []);
  const display = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        uniforms: {
          uA: { value: from },
          uB: { value: to },
          uScan: { value: 0 },
          uLine: { value: 0 },
          uOn: { value: 1 },
          uGlow: { value: new THREE.Color("#f04e23") },
        },
      }),
    [] // eslint-disable-line react-hooks/exhaustive-deps -- the pictures are swapped in below
  );
  useEffect(() => {
    display.uniforms.uA.value = from;
    display.uniforms.uB.value = to;
  }, [display, from, to]);
  useEffect(
    () => () => {
      display.dispose();
      metal.dispose();
      pad.dispose();
      deck.map?.dispose();
      deck.dispose();
    },
    [display, metal, pad, deck]
  );

  useFrame(() => {
    display.uniforms.uScan.value = scan.current;
    display.uniforms.uLine.value = line.current;
    const o = open ? open.current : 1;
    display.uniforms.uOn.value = THREE.MathUtils.smoothstep(o, 0.28, 0.62);
    if (lid.current) lid.current.rotation.x = THREE.MathUtils.lerp(Math.PI / 2 - 0.012, -0.24, o);
  });

  return (
    <group position={[0, -LID * 0.5, -DEPTH * 0.16]}>
      <group position={[0, 0, DEPTH / 2]} rotation-x={-Math.PI / 2}>
        <mesh geometry={shape.base} material={metal} castShadow />
        <mesh geometry={shape.keys} material={deck} position={[0, 0.56, BASE / 2 + 0.003]} />
        <mesh geometry={shape.pad} material={pad} position={[0, -1.06, BASE / 2 + 0.003]} />
      </group>
      <group ref={lid} position={[0, BASE / 2 + 0.03, 0.03]}>
        <group position={[0, LID / 2, 0]}>
          <mesh geometry={shape.lid} material={metal} castShadow />
          <mesh geometry={shape.bezel} material={paint.black} position-z={0.053} />
          <mesh geometry={shape.glass} material={display} position={[0, 0.02, 0.056]} />
          <mesh geometry={shape.glass} material={paint.glass} position={[0, 0.02, 0.06]} />
          {/* The mark on the back of the lid, where a maker puts it. */}
          <mesh position={[0, 0.05, -0.056]} rotation-y={Math.PI} material={paint.orange}>
            <planeGeometry args={[0.34, 0.34]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

/** Where things are on the laptop, for anything pinned to it. */
export const SCREEN = { w: GLASS_W, h: GLASS_H, y: 0 };
