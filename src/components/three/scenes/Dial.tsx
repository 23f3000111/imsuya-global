"use client";

import { useEffect, useMemo, useRef, type ReactNode, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Spring } from "../kit/rig";
import { restHand, useHand, type Grip } from "../kit/useHand";
import { Stage, VIEW } from "../kit/Stage";
import { useSpot } from "../kit/useSpot";
import { finishes } from "../kit/finish";
import { loadImage } from "../kit/pictures";
import { roundPlane, solid } from "../kit/shapes";

/*
 * The services header: one big selector dial with four stops. Turning it picks
 * a service, the way the copy asks you to. It follows the hand exactly, then
 * runs on and drops into the nearest stop.
 */

const R = 2.15;
const PLATE = 3.62;
/** Degrees from twelve o'clock for each stop. */
const STOPS = [-54, -18, 18, 54].map(THREE.MathUtils.degToRad);

function round(radius: number, depth: number, bevel: number, steps = 5) {
  const s = new THREE.Shape();
  s.absarc(0, 0, radius, 0, Math.PI * 2, false);
  return solid(s, depth, bevel, { steps, curve: 96, crease: 0.5 });
}

/** The grip: a ring of fine ridges, like the edge of a camera lens. */
function grooved(radius: number, depth: number) {
  const s = new THREE.Shape();
  const teeth = 96;
  for (let i = 0; i <= teeth * 4; i++) {
    const a = (i / (teeth * 4)) * Math.PI * 2;
    const r = radius + (i % 4 < 2 ? 0.035 : -0.01);
    if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  return solid(s, depth, 0.03, { steps: 2, curve: 1, crease: 0.3 });
}

/** The service icons are solid silhouettes; print one in any colour. */
function iconMaterial(slug: string) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 192;
  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  loadImage(`/services/icons/${slug}.png`)
    .then((img) => {
      const c = canvas.getContext("2d")!;
      const k = Math.min(176 / img.naturalWidth, 176 / img.naturalHeight);
      const w = img.naturalWidth * k;
      const h = img.naturalHeight * k;
      c.drawImage(img, (192 - w) / 2, (192 - h) / 2, w, h);
      c.globalCompositeOperation = "source-in";
      c.fillStyle = "#ffffff";
      c.fillRect(0, 0, 192, 192);
      map.needsUpdate = true;
    })
    .catch(() => {});
  return new THREE.MeshBasicMaterial({ map, transparent: true, color: "#081d38", toneMapped: false, depthWrite: false });
}

function Knob({
  host,
  spot,
  slugs,
  index,
  still,
  onTurn,
}: {
  host: RefObject<HTMLElement | null>;
  spot: RefObject<HTMLElement | null>;
  slugs: string[];
  index: number;
  still: boolean;
  onTurn: (i: number) => void;
}) {
  const paint = finishes();
  const place = useSpot(host, spot);

  const shape = useMemo(
    () => ({
      plate: round(PLATE, 0.36, 0.175, 9),
      skirt: round(R + 0.12, 0.2, 0.06),
      grip: grooved(R, 0.95),
      cap: round(R * 0.865, 0.2, 0.08, 6),
      line: solid(
        (() => {
          const s = new THREE.Shape();
          const w = 0.105;
          const a = R * 0.3;
          const b = R * 0.74;
          s.absarc(0, b - w, w, 0, Math.PI, false);
          s.lineTo(-w, a + w);
          s.absarc(0, a + w, w, Math.PI, Math.PI * 2, false);
          s.closePath();
          return s;
        })(),
        0.07,
        0.02,
        { curve: 12 }
      ),
      icon: roundPlane(0.82, 0.82, 0.01),
      dot: new THREE.CircleGeometry(0.035, 20),
    }),
    []
  );
  const icons = useMemo(() => slugs.map(iconMaterial), [slugs]);
  const dots = useMemo(() => new THREE.MeshBasicMaterial({ color: "#9fb0c8", toneMapped: false }), []);
  useEffect(
    () => () => {
      icons.forEach((m) => {
        m.map?.dispose();
        m.dispose();
      });
    },
    [icons]
  );

  const body = useRef<THREE.Group>(null);
  const knob = useRef<THREE.Group>(null);
  const press = useRef(new Spring(0, 320, 22));
  const turn = useRef(new Spring(STOPS[index] - (still ? 0 : 2.4), 130, 15));
  const lean = useRef({ x: 0, y: 0 });
  const at = useRef(index);
  const held = useRef({ from: 0, start: 0, last: 0, speed: 0 });
  const grip = useRef<Grip[]>([]);
  const navy = useMemo(() => new THREE.Color("#081d38"), []);
  const orange = useMemo(() => new THREE.Color("#f04e23"), []);

  // The read-out's own buttons turn the dial too.
  useEffect(() => {
    if (at.current === index && Math.abs(turn.current.target - STOPS[index]) < 0.001) return;
    at.current = index;
    turn.current.target = STOPS[index];
  }, [index]);

  const centre = useRef({ x: 0, y: 0 });
  /** The hand's bearing from the middle of the dial, clockwise from the top. */
  const bearing = (x: number, y: number) => Math.atan2(x - centre.current.x, y - centre.current.y);

  const hand = useHand({
    host,
    grips: () => grip.current,
    onGrab: (id) => {
      if (id !== 0) return;
      const h = hand.current;
      held.current = { from: turn.current.value, start: bearing(h.x, h.y), last: bearing(h.x, h.y), speed: 0 };
      press.current.target = -0.07;
    },
    onLetGo: (id) => {
      if (id !== 0) return;
      press.current.target = 0;
      // Run on a little, then drop into whichever stop is nearest.
      const lands = turn.current.value + held.current.speed * 0.12;
      let best = 0;
      STOPS.forEach((s, i) => {
        if (Math.abs(s - lands) < Math.abs(STOPS[best] - lands)) best = i;
      });
      turn.current.speed = THREE.MathUtils.clamp(held.current.speed, -16, 16);
      turn.current.target = STOPS[best];
      at.current = best;
      onTurn(best);
    },
    onPick: (id) => {
      const next = id === 0 ? (at.current + 1) % STOPS.length : id - 1;
      at.current = next;
      turn.current.target = STOPS[next];
      press.current.speed = -1.6;
      onTurn(next);
    },
  });

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 1 / 24);
    const h = hand.current;
    const g = body.current;
    const k = knob.current;
    if (!g || !k) return;

    const { x, y, w, h: tall } = place.current;
    const scale = Math.min(w, tall) / 2 / PLATE;
    g.scale.setScalar(scale);
    g.position.set(x, y, 0);
    centre.current = { x, y };

    const t = clock.elapsedTime;
    const want = h.inside && h.mouse ? { x: h.x / VIEW / 2, y: h.y / VIEW } : { x: still ? 0.1 : Math.sin(t * 0.4) * 0.24, y: still ? 0 : Math.cos(t * 0.33) * 0.18 };
    lean.current.x += (want.x - lean.current.x) * (1 - Math.pow(0.04, dt));
    lean.current.y += (want.y - lean.current.y) * (1 - Math.pow(0.04, dt));
    g.rotation.set(-0.2 - lean.current.y * 0.34, -0.36 + lean.current.x * 0.55, 0);

    if (h.held === 0) {
      const now = bearing(h.hx - grip.current[0].x + h.x - (h.hx - grip.current[0].x), h.y);
      let d = now - held.current.last;
      if (d > Math.PI) d -= Math.PI * 2;
      if (d < -Math.PI) d += Math.PI * 2;
      held.current.last = now;
      held.current.from += d;
      held.current.speed = THREE.MathUtils.lerp(held.current.speed, d / dt, 0.35);
      // Past the first or last stop it gives a little, then won't.
      const lo = STOPS[0];
      const hi = STOPS[STOPS.length - 1];
      const raw = held.current.from;
      const over = raw < lo ? raw - lo : raw > hi ? raw - hi : 0;
      turn.current.value = THREE.MathUtils.clamp(raw, lo, hi) + (over * 0.4) / (1 + Math.abs(over) * 1.8);
      turn.current.speed = 0;
    } else turn.current.advance(dt);

    k.rotation.z = -turn.current.value;
    k.position.z = 0.6 + press.current.advance(dt);

    icons.forEach((m, i) => {
      const near = Math.max(0, 1 - Math.abs(turn.current.value - STOPS[i]) / 0.3);
      m.color.lerpColors(navy, orange, near);
    });

    grip.current = [
      { id: 0, x, y, z: 0.6, rx: R * scale * 1.02, ry: R * scale * 1.02 },
      ...STOPS.map((a, i) => ({
        id: i + 1,
        x: x + Math.sin(a) * (R + 0.78) * scale * 0.95,
        y: y + Math.cos(a) * (R + 0.78) * scale,
        z: 0.4,
        rx: 0.6 * scale,
        ry: 0.6 * scale,
      })),
    ];
    restHand(h, dt);
  });

  return (
    <group ref={body}>
      <mesh geometry={shape.plate} material={paint.white} castShadow />
      {STOPS.map((a, i) => (
        <mesh key={i} geometry={shape.icon} material={icons[i]} position={[Math.sin(a) * (R + 0.78), Math.cos(a) * (R + 0.78), 0.205]} />
      ))}
      {Array.from({ length: 31 }, (_, i) => {
        const a = THREE.MathUtils.degToRad(-54 + (i * 108) / 30);
        const main = i % 10 === 0;
        return main ? null : (
          <mesh key={`d${i}`} geometry={shape.dot} material={dots} position={[Math.sin(a) * (R + 0.33), Math.cos(a) * (R + 0.33), 0.2]} />
        );
      })}
      <mesh geometry={shape.skirt} material={paint.steel} position-z={0.24} castShadow />
      <group ref={knob}>
        <mesh geometry={shape.grip} material={paint.navy} castShadow />
        <mesh geometry={shape.cap} material={paint.orange} position-z={0.5} castShadow />
        <mesh geometry={shape.line} material={paint.white} position-z={0.62} />
      </group>
    </group>
  );
}

export function Dial(props: {
  host: RefObject<HTMLElement | null>;
  spot: RefObject<HTMLElement | null>;
  slugs: string[];
  index: number;
  still: boolean;
  onTurn: (i: number) => void;
  fallback?: ReactNode;
}) {
  const { fallback, ...rest } = props;
  return (
    <Stage fallback={fallback} shadow={0.24}>
      <Knob {...rest} />
    </Stage>
  );
}
