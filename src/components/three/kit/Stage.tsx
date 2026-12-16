"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, Lightformer, PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";

/** The visible height of every scene, in its own units, whatever the screen. */
export const VIEW = 10;
const DISTANCE = 19;
const FOV = THREE.MathUtils.radToDeg(2 * Math.atan(VIEW / 2 / DISTANCE));

/** How far behind the objects the white wall is. */
export const WALL = -1.5;

export function hasWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2"));
  } catch {
    return false;
  }
}

/**
 * A photographic studio: big soft lights reflected in the objects, one key
 * light from the upper left, and a wall that catches nothing but shadow. The
 * wall is transparent, so the shadow falls on the page itself and on whatever
 * words are printed there.
 *
 * It draws only while it is on screen, and drops its resolution if the device
 * can't hold the frame rate.
 */
export function Stage({
  children,
  className = "",
  wall = true,
  shadow = 0.2,
  fallback,
  ground = "light",
}: {
  children: ReactNode;
  className?: string;
  /** Catch shadows on the page. Off where the ground is drawn by the scene. */
  wall?: boolean;
  shadow?: number;
  /** Shown instead when the browser has no WebGL. */
  fallback?: ReactNode;
  /** What the objects reflect: a white room, or a dark one with strip lights. */
  ground?: "light" | "dark";
}) {
  const box = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [able, setAble] = useState<boolean | null>(null);
  const [dpr, setDpr] = useState<number>(1.5);

  useEffect(() => {
    setAble(hasWebGL());
    const small = window.matchMedia("(max-width: 767px)").matches;
    const dots = window.devicePixelRatio || 1;
    // Ordinary laptop screens get a little more than one sample a pixel, or
    // the thin wires and bright edges come out jagged.
    setDpr(small ? Math.min(dots, 1.75) : Math.min(Math.max(dots, 1.4), 1.8));
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "80px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={box} aria-hidden className={`stage ${className}`}>
      {able === false && fallback}
      {able && (
        <Canvas
          shadows="variance"
          dpr={dpr}
          frameloop={visible ? "always" : "never"}
          camera={{ position: [0, 0, DISTANCE], fov: FOV, near: 1, far: 60 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          style={{ pointerEvents: "none" }}
          onCreated={({ gl }) => {
            // Khronos neutral keeps a product's own colour true, which here
            // means the orange and the navy stay the brand's.
            gl.toneMapping = THREE.NeutralToneMapping;
            gl.toneMappingExposure = 1;
          }}
        >
          <PerformanceMonitor onDecline={() => setDpr((d) => Math.max(0.85, d * 0.78))} flipflops={2} />
          <Studio ground={ground} />
          <directionalLight
            position={[-5.5, 9.5, 13]}
            intensity={ground === "light" ? 1.5 : 1.1}
            castShadow
            shadow-mapSize={[1024, 1024]}
            shadow-radius={11}
            shadow-blurSamples={14}
            shadow-bias={-0.0004}
            shadow-camera-left={-14}
            shadow-camera-right={14}
            shadow-camera-top={9}
            shadow-camera-bottom={-11}
            shadow-camera-near={2}
            shadow-camera-far={34}
          />
          {wall && (
            <mesh receiveShadow position={[0, 0, WALL]}>
              <planeGeometry args={[60, 30]} />
              <shadowMaterial transparent color="#081d38" opacity={shadow} />
            </mesh>
          )}
          {children}
        </Canvas>
      )}
    </div>
  );
}

/** Soft boxes, baked once into what the objects reflect. */
function Studio({ ground }: { ground: "light" | "dark" }) {
  const light = ground === "light";
  return (
    <Environment resolution={256} frames={1}>
      <color attach="background" args={[light ? "#d4d6da" : "#0a1c34"]} />
      <Lightformer form="rect" intensity={light ? 3.2 : 2.4} position={[0, 9, 3]} rotation={[Math.PI / 2, 0, 0]} scale={[16, 8, 1]} />
      <Lightformer form="rect" intensity={light ? 2.6 : 2.2} position={[-10, 2, 4]} rotation={[0, Math.PI / 2.3, 0]} scale={[5, 12, 1]} />
      <Lightformer form="rect" intensity={light ? 1.4 : 1.2} position={[11, 1, 1]} rotation={[0, -Math.PI / 2, 0]} scale={[3, 12, 1]} />
      <Lightformer form="rect" intensity={light ? 1.1 : 0.35} position={[0, 0, 14]} rotation={[0, Math.PI, 0]} scale={[18, 10, 1]} />
      <Lightformer form="rect" intensity={light ? 0.5 : 0.2} position={[0, -9, 2]} rotation={[-Math.PI / 2, 0, 0]} scale={[16, 8, 1]} />
    </Environment>
  );
}
