"use client";

import { useEffect, useMemo } from "react";
import { finishes, screen } from "../kit/finish";
import { cover, face, picture, rounded } from "../kit/pictures";
import { roundPlane, slab } from "../kit/shapes";

type Line = { from: "client" | "maya"; text: string };

/** Maya taking a booking, the same conversation the ads show. */
const CHAT: Line[] = [
  { from: "client", text: "Hi! Can I book a gel manicure this Saturday at 11?" },
  { from: "maya", text: "Hi Aisyah! Priya is free on Saturday at 11 AM. Shall I book it?" },
  { from: "client", text: "Yes please!" },
  { from: "maya", text: "Done. Saturday, 11 AM with Priya, RM60. Your confirmation is on its way." },
];

function chat() {
  const w = 560;
  const h = 1180;
  return picture(w, h, (c) => {
    c.fillStyle = "#f3f6fb";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#081d38";
    c.fillRect(0, 0, w, 204);
    c.fillStyle = "#f04e23";
    c.beginPath();
    c.arc(78, 138, 36, 0, Math.PI * 2);
    c.fill();
    c.fillStyle = "#ffffff";
    c.textBaseline = "middle";
    c.textAlign = "center";
    c.font = face(600, 34);
    c.fillText("M", 78, 141);
    c.textAlign = "left";
    c.font = face(600, 33);
    c.fillText("Maya", 134, 122);
    c.font = face(400, 24);
    c.fillStyle = "rgba(255,255,255,.75)";
    c.fillText("Bloom Salon & Spa", 134, 158);
    c.fillStyle = "#ffffff";
    c.font = face(600, 24);
    c.fillText("11:48", 44, 44);

    let y = 250;
    for (const line of CHAT) {
      const mine = line.from === "client";
      c.font = face(400, 27);
      const max = 366;
      const words = line.text.split(" ");
      const rows: string[] = [];
      let row = "";
      for (const word of words) {
        const next = row ? `${row} ${word}` : word;
        if (c.measureText(next).width > max) {
          rows.push(row);
          row = word;
        } else row = next;
      }
      rows.push(row);
      const bw = Math.min(max, Math.max(...rows.map((r) => c.measureText(r).width))) + 48;
      const bh = rows.length * 36 + 36;
      const x = mine ? w - bw - 28 : 28;
      c.fillStyle = mine ? "#f04e23" : "#ffffff";
      rounded(c, x, y, bw, bh, 26);
      c.fill();
      c.fillStyle = mine ? "#ffffff" : "#081d38";
      c.textBaseline = "top";
      rows.forEach((r, i) => c.fillText(r, x + 24, y + 21 + i * 36));
      y += bh + 20;
    }
    c.fillStyle = "#ffffff";
    rounded(c, 28, h - 112, w - 56, 66, 33);
    c.fill();
    c.fillStyle = "rgba(8,29,56,.5)";
    c.textBaseline = "middle";
    c.font = face(400, 25);
    c.fillText("Message", 60, h - 78);
  });
}

/** A still of an app, filling the screen. */
function still(src: string) {
  return picture(560, 1180, (c, [img]) => {
    c.fillStyle = "#081d38";
    c.fillRect(0, 0, 560, 1180);
    if (img) cover(c, img, 0, 0, 560, 1180);
  }, [src]);
}

export function Phone({ height = 3, image }: { height?: number; image?: string }) {
  const paint = finishes();
  const width = height * 0.492;
  const depth = height * 0.052;

  const shape = useMemo(() => {
    const rim = height * 0.017;
    return {
      body: slab(width, height, depth, height * 0.078, height * 0.013),
      face: roundPlane(width - rim * 2, height - rim * 2, height * 0.064),
      pill: roundPlane(width * 0.28, height * 0.032, height * 0.016),
    };
  }, [width, height, depth]);

  const art = useMemo(() => screen(image ? still(image) : chat()), [image]);
  useEffect(
    () => () => {
      art.map?.dispose();
      art.dispose();
    },
    [art]
  );

  return (
    <group>
      <mesh geometry={shape.body} material={paint.black} castShadow />
      <mesh geometry={shape.face} material={art} position-z={depth / 2 + 0.003} />
      <mesh geometry={shape.pill} material={paint.black} position={[0, height * 0.457, depth / 2 + 0.006]} />
      <mesh geometry={shape.face} material={paint.glass} position-z={depth / 2 + 0.009} />
      <mesh position={[0, height / 2 + 0.07, 0]} material={paint.steel} castShadow>
        <torusGeometry args={[0.085, 0.02, 10, 24]} />
      </mesh>
    </group>
  );
}
