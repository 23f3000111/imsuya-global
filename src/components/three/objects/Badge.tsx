"use client";

import { useEffect, useMemo } from "react";
import { finishes, screen } from "../kit/finish";
import { cover, face, loadImage, picture, rounded } from "../kit/pictures";
import { roundPlane, slab } from "../kit/shapes";

export type Person = {
  name: string;
  role: string;
  years: string;
  focus: string;
  photo: string;
  /** Where the face is in the photograph, 0 to 1 each way. */
  focusX: number;
  focusY: number;
  zoom: number;
  askLabel: string;
};

export const BADGE_W = 2.15;
export const BADGE_H = 3.1;

/** Words broken to fit, drawn line by line; returns where the last one ended. */
function wrap(c: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, line: number) {
  let row = "";
  for (const word of text.split(" ")) {
    const next = row ? `${row} ${word}` : word;
    if (c.measureText(next).width > max && row) {
      c.fillText(row, x, y);
      y += line;
      row = word;
    } else row = next;
  }
  c.fillText(row, x, y);
  return y;
}

const W = 640;
const H = Math.round((W * BADGE_H) / BADGE_W);

function front(p: Person) {
  return picture(
    W,
    H,
    (c, [photo, mark]) => {
      c.fillStyle = "#ffffff";
      c.fillRect(0, 0, W, H);
      const ph = Math.round(H * 0.685);
      c.save();
      c.beginPath();
      c.rect(0, 0, W, ph);
      c.clip();
      c.fillStyle = "#dfe6f1";
      c.fillRect(0, 0, W, ph);
      if (photo) {
        const z = p.zoom;
        const x = (W - W * z) * p.focusX;
        // Let down a little so the slot above never cuts into anyone's hair;
        // the first rows of the backdrop are stretched to fill the gap.
        const y = 74;
        cover(c, photo, x, y, W * z, ph * z, p.focusX, p.focusY);
        c.drawImage(c.canvas, 0, y + 1, W, 2, 0, 0, W, y + 2);
      }
      c.restore();
      c.fillStyle = "#f04e23";
      c.fillRect(0, ph, W, 12);
      c.textBaseline = "alphabetic";
      c.fillStyle = "#081d38";
      c.font = face(600, 82);
      c.letterSpacing = "-3px";
      c.fillText(p.name, 40, ph + 112);
      c.letterSpacing = "0px";
      c.fillStyle = "rgba(8,29,56,.74)";
      c.font = face(400, 36);
      c.fillText(p.role, 42, ph + 166);
      if (mark) {
        const mw = 118;
        c.drawImage(mark, W - mw - 38, ph + 64, mw, mw * (mark.naturalHeight / mark.naturalWidth));
      }
      // The slot the lanyard goes through.
      c.fillStyle = "#ffffff";
      rounded(c, W / 2 - 62, 30, 124, 26, 13);
      c.fill();
      c.fillStyle = "rgba(8,29,56,.35)";
      rounded(c, W / 2 - 56, 35, 112, 16, 8);
      c.fill();
    },
    [p.photo, "/brand/mark.svg"]
  );
}

function back(p: Person) {
  return picture(W, H, (c) => {
    c.fillStyle = "#081d38";
    c.fillRect(0, 0, W, H);
    c.fillStyle = "#ffffff";
    rounded(c, W / 2 - 62, 30, 124, 26, 13);
    c.fill();
    c.textBaseline = "alphabetic";
    c.fillStyle = "rgba(255,255,255,.78)";
    c.font = face(400, 38);
    c.fillText(p.askLabel, 46, 200);
    c.fillStyle = "#ffffff";
    c.font = face(600, 78);
    c.letterSpacing = "-3px";
    const end = wrap(c, p.focus, 44, 288, W - 88, 82);
    c.letterSpacing = "0px";
    c.fillStyle = "#f04e23";
    c.fillRect(46, end + 46, 72, 10);
    c.fillStyle = "rgba(255,255,255,.78)";
    c.font = face(400, 38);
    wrap(c, p.years, 46, end + 124, W - 92, 50);
  });
}

/** A team pass: the person on the front, what to ask them about on the back. */
export function Badge({ person }: { person: Person }) {
  const paint = finishes();
  const shape = useMemo(
    () => ({ body: slab(BADGE_W, BADGE_H, 0.07, 0.17, 0.033), face: roundPlane(BADGE_W - 0.045, BADGE_H - 0.045, 0.15), clip: slab(0.3, 0.26, 0.09, 0.07, 0.025) }),
    []
  );
  const art = useMemo(() => ({ front: screen(front(person)), back: screen(back(person)) }), [person]);
  useEffect(
    () => () => {
      for (const m of [art.front, art.back]) {
        m.map?.dispose();
        m.dispose();
      }
    },
    [art]
  );
  return (
    <group>
      <mesh geometry={shape.body} material={paint.white} castShadow />
      <mesh geometry={shape.face} material={art.front} position-z={0.038} />
      <mesh geometry={shape.face} material={paint.glass} position-z={0.041} />
      <mesh geometry={shape.face} material={art.back} position-z={-0.038} rotation-y={Math.PI} />
      <mesh geometry={shape.clip} material={paint.steel} position={[0, BADGE_H / 2 + 0.07, 0]} castShadow />
      <mesh material={paint.steel} position={[0, BADGE_H / 2 - 0.12, 0]} castShadow>
        <torusGeometry args={[0.11, 0.024, 10, 24]} />
      </mesh>
    </group>
  );
}

export const preloadPhoto = (src: string) => loadImage(src).catch(() => undefined);
