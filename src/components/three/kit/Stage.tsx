"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { lightStudio } from "./studio";
import { hasWebGL } from "@/lib/webgl";

/** The visible height of every scene, in its own units, whatever the screen. */
export const VIEW = 10;
const DISTANCE = 19;
const FOV = THREE.MathUtils.radToDeg(2 * Math.atan(VIEW / 2 / DISTANCE));

/** How far behind the objects the white wall is. */
export const WALL = -1.5;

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
  const [prepared, setPrepared] = useState(false);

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
          frameloop={visible && prepared ? "always" : "never"}
          camera={{ position: [0, 0, DISTANCE], fov: FOV, near: 1, far: 60 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          style={{ pointerEvents: "none" }}
          onCreated={({ gl }) => {
            // Khronos neutral keeps a product's own colour true, which here
            // means the orange and the navy stay the brand's.
            gl.toneMapping = THREE.NeutralToneMapping;
            gl.toneMappingExposure = 1;
            // Asking for a shader's error log makes the page wait for it.
            gl.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
          }}
        >
          <PerformanceMonitor onDecline={() => setDpr((d) => Math.max(0.85, d * 0.78))} flipflops={2} />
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
          <Prepare lit={ground === "light"} onReady={() => setPrepared(true)} />
        </Canvas>
      )}
    </div>
  );
}

/**
 * Gets everything ready before the first frame: the studio's light, then the
 * paints, which the graphics card prepares in the background. Drawing straight
 * away would stop the whole page until they were done.
 */
function Prepare({ lit, onReady }: { lit: boolean; onReady: () => void }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const done = useRef(onReady);

  useEffect(() => {
    let here = true;
    const patience = new Promise((go) => window.setTimeout(go, 5000));
    void (async () => {
      if (lit) await lightStudio(scene);
      if (!here) return;
      await Promise.race([gl.compileAsync(scene, camera).catch(() => {}), patience]);
      if (here) done.current();
    })();
    return () => {
      here = false;
    };
  }, [gl, scene, camera, lit]);

  return null;
}
