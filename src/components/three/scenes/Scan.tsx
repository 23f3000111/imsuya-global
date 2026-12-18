"use client";

import { useEffect, useMemo, useRef, type ReactNode, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { Spring } from "../kit/rig";
import { restHand, useHand, type Grip } from "../kit/useHand";
import { Stage } from "../kit/Stage";
import { useSpot } from "../kit/useSpot";
import { face, picture, rounded } from "../kit/pictures";
import { Laptop, LAPTOP_W } from "../objects/Laptop";

/*
 * The free audit's object: the two websites from the ad, on a laptop you can
 * scan. Move across it and the line of light turns the old site into the new
 * one. The address bar shows whatever the visitor has typed.
 */

function website(src: string, secure: boolean, address: { current: string }) {
  return picture(
    1440,
    900,
    (c, [img]) => {
      c.fillStyle = "#eef2f8";
      c.fillRect(0, 0, 1440, 900);
      if (img) c.drawImage(img, 0, 0, 1440, 900);
      // The visitor's own address, over the sample one.
      c.fillStyle = "#ffffff";
      rounded(c, 118, 11, 856, 40, 20);
      c.fill();
      c.textBaseline = "middle";
      c.textAlign = "left";
      let x = 146;
      if (!secure) {
        c.fillStyle = "#c93a12";
        c.font = face(500, 21);
        c.fillText("Not secure", x, 32);
        x += 128;
      } else {
        c.strokeStyle = "#16795a";
        c.lineWidth = 2.6;
        rounded(c, x, 29, 15, 12, 3);
        c.stroke();
        c.beginPath();
        c.arc(x + 7.5, 28, 4.8, Math.PI, 0);
        c.stroke();
        x += 28;
      }
      c.fillStyle = "#081d38";
      c.font = face(500, 23);
      let text = address.current;
      while (c.measureText(text).width > 680 && text.length > 4) text = `${text.slice(0, -2)}…`.replace("……", "…");
      c.fillText(text, x, 32);
    },
    [src]
  );
}

/** Pins, as a share of the laptop's width and height from its middle. */
const PINS: { x: number; y: number; z: number; at: number }[] = [
  { x: -0.47, y: 0.42, z: 0.2, at: 0.16 },
  { x: 0.5, y: 0.1, z: 0.4, at: 0.84 },
  { x: -0.46, y: -0.3, z: 1.2, at: 0.46 },
];

function Desk({
  host,
  spot,
  still,
  address,
  pins,
}: {
  host: RefObject<HTMLElement | null>;
  spot: RefObject<HTMLElement | null>;
  still: boolean;
  address: string;
  pins: RefObject<(HTMLElement | null)[]>;
}) {
  const place = useSpot(host, spot);
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const body = useRef<THREE.Group>(null);
  const typed = useRef(address);
  const scan = useRef(0);
  const line = useRef(1);
  const open = useRef(still ? 1 : 0);
  const lidSpring = useRef(new Spring(still ? 1 : 0, 34, 10));
  const lean = useRef({ x: 0, y: 0 });
  const idle = useRef(0);
  const grip = useRef<Grip[]>([]);
  const v = useRef(new THREE.Vector3());
  const wide = useRef<number[]>([]);
  const frame = useRef(0);

  const art = useMemo(
    () => ({ old: website("/audit-demo/old.webp", false, typed), neu: website("/audit-demo/new.webp", true, typed) }),
    []
  );
  useEffect(
    () => () => {
      art.old.dispose();
      art.neu.dispose();
    },
    [art]
  );

  // Redraw only the address as it is typed.
  useEffect(() => {
    typed.current = address;
    art.old.userData.paint?.();
    art.neu.userData.paint?.();
  }, [address, art]);

  const hand = useHand({ host, grips: () => grip.current });

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 1 / 24);
    const p = place.current;
    const g = body.current;
    if (!g || !p.ready) return;
    const t = clock.elapsedTime;
    const h = hand.current;
    // The near edge of the keyboard looms larger than the screen does.
    // Straight on, the front of the keyboard comes toward you and looks
    // wider than the screen, so it is drawn smaller than when it stood at an angle.
    const s = Math.min(p.w / (LAPTOP_W * 1.55), p.h / 5.8, 1.35);
    const half = (LAPTOP_W / 2) * s;

    lidSpring.current.target = 1;
    open.current = lidSpring.current.advance(dt);

    const on = h.inside && Math.abs(h.y - p.y) < 2.6 * s && h.x > p.x - half * 1.15 && h.x < p.x + half * 1.15;
    if (h.held !== null || (on && h.mouse)) {
      const want = THREE.MathUtils.clamp((h.x - (p.x - half * 0.94)) / (half * 1.88), 0, 1);
      scan.current += (want - scan.current) * (1 - Math.pow(0.00002, dt));
      idle.current = 0;
    } else if (!still) {
      // Left alone it sweeps across, holds on the new site, and goes back.
      idle.current += dt;
      const k = (Math.max(0, t - 1.4) % 9) / 9;
      const want = k < 0.36 ? THREE.MathUtils.smootherstep(k / 0.36, 0, 1) : k < 0.72 ? 1 : 1 - THREE.MathUtils.smootherstep((k - 0.72) / 0.2, 0, 1);
      const pull = Math.min(1, idle.current / 1.2);
      scan.current += (want - scan.current) * (1 - Math.pow(0.0006, dt)) * pull;
    } else scan.current = 0.5;
    const edge = Math.min(scan.current, 1 - scan.current);
    line.current = THREE.MathUtils.smoothstep(edge, 0.002, 0.03) * THREE.MathUtils.smoothstep(open.current, 0.6, 0.95);

    // Straight on to the viewer (Part 5), leaning only a touch toward the hand.
    const to = h.inside && h.mouse ? { x: (h.x - p.x) * 0.018, y: (h.y - p.y) * 0.015 } : { x: 0, y: still ? 0 : Math.cos(t * 0.38) * 0.02 };
    lean.current.x += (to.x - lean.current.x) * (1 - Math.pow(0.03, dt));
    lean.current.y += (to.y - lean.current.y) * (1 - Math.pow(0.03, dt));
    g.position.set(p.x, p.y + 0.42 * s + (still ? 0 : Math.sin(t * 0.8) * 0.05), 0.3);
    g.rotation.set(0.12 - lean.current.y, lean.current.x, 0);
    g.scale.setScalar(s);
    g.updateMatrixWorld();

    grip.current = [{ id: 0, x: p.x, y: p.y, z: 0.3, rx: half, ry: 2.3 * s }];
    restHand(h, dt);

    frame.current++;
    PINS.forEach((pin, i) => {
      const el = pins.current?.[i];
      if (!el) return;
      v.current.set(pin.x * LAPTOP_W, pin.y * 4.4, pin.z).applyMatrix4(g.matrixWorld).project(camera);
      // Never half off the side of a phone.
      if (!wide.current[i] || frame.current % 40 === 0) wide.current[i] = el.offsetWidth;
      const room = wide.current[i] / 2 + 10;
      const px = THREE.MathUtils.clamp(((v.current.x + 1) / 2) * size.width, room, size.width - room);
      el.style.transform = `translate(${px}px, ${((1 - v.current.y) / 2) * size.height}px) translate(-50%, -50%)`;
      const done = scan.current > pin.at ? "1" : "0";
      if (el.dataset.done !== done) el.dataset.done = done;
      const shown = open.current > 0.9 ? "1" : "0";
      if (el.dataset.shown !== shown) el.dataset.shown = shown;
    });
  });

  return (
    <group ref={body}>
      <Laptop from={art.old} to={art.neu} scan={scan} line={line} open={open} />
    </group>
  );
}

export function Scan(props: {
  host: RefObject<HTMLElement | null>;
  spot: RefObject<HTMLElement | null>;
  still: boolean;
  address: string;
  pins: RefObject<(HTMLElement | null)[]>;
  fallback?: ReactNode;
}) {
  const { fallback, ...rest } = props;
  return (
    <Stage fallback={fallback} shadow={0.22}>
      <Desk {...rest} />
    </Stage>
  );
}
