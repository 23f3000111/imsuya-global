import * as THREE from "three";
import { BRACKET, G, HOLES, MARK_ASPECT, PIXELS } from "../markShape";

/*
 * The site's motif is the Imsuya mark: a G whose edge breaks into squares
 * that drift away. Everything pixel-built on the site comes from here: shapes
 * drawn on a canvas at a large size, then read back one sample per cell.
 */

/** One square of a shape: its place in cells from the middle (y up) and its ink. */
export type PixelCell = { x: number; y: number; ink: Ink };

export type Ink = "navy" | "orange" | "white";

/**
 * Paint for each ink, a touch deeper than the brand values: the studio light
 * lifts the lit faces back to #081D38 and #F04E23.
 */
export const PAINT: Record<Ink, THREE.Color> = {
  navy: new THREE.Color("#04162f"),
  orange: new THREE.Color("#ef3c00"),
  white: new THREE.Color("#f3f6fb"),
};

const SOURCE: Record<Ink, [number, number, number]> = {
  navy: [8, 29, 56],
  orange: [240, 78, 35],
  white: [255, 255, 255],
};

function nearest(r: number, g: number, b: number): Ink {
  let best: Ink = "navy";
  let least = Infinity;
  for (const ink of Object.keys(SOURCE) as Ink[]) {
    const [R, Gr, B] = SOURCE[ink];
    const d = (r - R) ** 2 + (g - Gr) ** 2 + (b - B) ** 2;
    if (d < least) {
      least = d;
      best = ink;
    }
  }
  return best;
}

/** Draw big, then keep one sample from the middle of every cell that has ink. */
export function rasterize(cols: number, rows: number, draw: (c: CanvasRenderingContext2D, k: number) => void): PixelCell[] {
  const k = 12;
  const canvas = document.createElement("canvas");
  canvas.width = cols * k;
  canvas.height = rows * k;
  const c = canvas.getContext("2d", { willReadFrequently: true });
  if (!c) return [];
  draw(c, k);
  const data = c.getImageData(0, 0, canvas.width, canvas.height).data;
  const out: PixelCell[] = [];
  for (let r = 0; r < rows; r++) {
    for (let q = 0; q < cols; q++) {
      const i = ((r * k + (k >> 1)) * canvas.width + q * k + (k >> 1)) * 4;
      if (data[i + 3] < 128) continue;
      out.push({ x: q - (cols - 1) / 2, y: (rows - 1) / 2 - r, ink: nearest(data[i], data[i + 1], data[i + 2]) });
    }
  }
  return out;
}

const NAVY = "#081d38";
const ORANGE = "#f04e23";
const WHITE = "#ffffff";

/** A grid-aligned block, in cells. */
const block = (c: CanvasRenderingContext2D, k: number, x: number, y: number, w: number, h: number, ink: string) => {
  c.fillStyle = ink;
  c.fillRect(x * k, y * k, w * k, h * k);
};

/** Take single cells back out, for round corners. */
const clear = (c: CanvasRenderingContext2D, k: number, cells: [number, number][]) => {
  for (const [x, y] of cells) c.clearRect(x * k, y * k, k, k);
};

/** Round the four corners of a block by one cell. */
const corners = (c: CanvasRenderingContext2D, k: number, x: number, y: number, w: number, h: number) =>
  clear(c, k, [
    [x, y],
    [x + w - 1, y],
    [x, y + h - 1],
    [x + w - 1, y + h - 1],
  ]);

export type ShapeId = "websites" | "assistants" | "software" | "brands";

/** A browser window with a website in it. */
function websites() {
  return rasterize(36, 25, (c, k) => {
    block(c, k, 0, 0, 36, 25, NAVY);
    corners(c, k, 0, 0, 36, 25);
    block(c, k, 1, 4, 34, 20, WHITE);
    // The three dots and the address bar.
    block(c, k, 2, 1, 2, 2, ORANGE);
    block(c, k, 5, 1, 2, 2, WHITE);
    block(c, k, 8, 1, 2, 2, WHITE);
    block(c, k, 13, 1, 15, 2, WHITE);
    // The page: a hero picture, a headline, a button, and three cards.
    block(c, k, 3, 6, 16, 9, ORANGE);
    block(c, k, 21, 7, 12, 2, NAVY);
    block(c, k, 21, 10, 9, 1, NAVY);
    block(c, k, 21, 12, 6, 2, ORANGE);
    block(c, k, 3, 17, 9, 5, NAVY);
    block(c, k, 14, 17, 9, 5, NAVY);
    block(c, k, 25, 17, 8, 5, ORANGE);
  });
}

/** An assistant: a round-cornered head with a face, and a speech bubble. */
function assistants() {
  return rasterize(34, 25, (c, k) => {
    // Antenna.
    block(c, k, 13, 0, 2, 2, ORANGE);
    block(c, k, 13, 2, 2, 2, NAVY);
    // Head.
    block(c, k, 2, 4, 24, 19, NAVY);
    clear(c, k, [
      [2, 4], [3, 4], [2, 5],
      [25, 4], [24, 4], [25, 5],
      [2, 22], [3, 22], [2, 21],
      [25, 22], [24, 22], [25, 21],
    ]);
    // Ears.
    block(c, k, 0, 11, 2, 5, NAVY);
    block(c, k, 26, 11, 2, 5, NAVY);
    // Eyes and a smile.
    block(c, k, 8, 9, 3, 4, WHITE);
    block(c, k, 17, 9, 3, 4, WHITE);
    block(c, k, 9, 10, 2, 2, ORANGE);
    block(c, k, 18, 10, 2, 2, ORANGE);
    block(c, k, 9, 17, 10, 1, WHITE);
    block(c, k, 8, 16, 1, 1, WHITE);
    block(c, k, 19, 16, 1, 1, WHITE);
    // A speech bubble, top right.
    block(c, k, 25, 0, 9, 6, ORANGE);
    corners(c, k, 25, 0, 9, 6);
    block(c, k, 26, 6, 2, 1, ORANGE);
    block(c, k, 27, 2, 1, 2, WHITE);
    block(c, k, 29, 2, 1, 2, WHITE);
    block(c, k, 31, 2, 1, 2, WHITE);
  });
}

/** A phone running an app. */
function software() {
  return rasterize(18, 30, (c, k) => {
    block(c, k, 0, 0, 18, 30, NAVY);
    clear(c, k, [
      [0, 0], [1, 0], [0, 1],
      [17, 0], [16, 0], [17, 1],
      [0, 29], [1, 29], [0, 28],
      [17, 29], [16, 29], [17, 28],
    ]);
    block(c, k, 1, 3, 16, 24, WHITE);
    block(c, k, 1, 3, 16, 6, ORANGE);
    block(c, k, 3, 5, 3, 3, WHITE);
    block(c, k, 7, 5, 7, 1, WHITE);
    block(c, k, 7, 7, 5, 1, WHITE);
    for (const y of [11, 15, 19]) {
      block(c, k, 3, y, 2, 2, ORANGE);
      block(c, k, 6, y, 9, 1, NAVY);
      block(c, k, 6, y + 1, 6, 1, NAVY);
    }
    block(c, k, 3, 23, 12, 2, ORANGE);
    block(c, k, 6, 28, 6, 1, WHITE);
  });
}

/** The Imsuya mark, from the official artwork. */
function brands() {
  const rows = 30;
  const cols = Math.round(rows * MARK_ASPECT);
  return rasterize(cols, rows, (c, k) => {
    const h = rows * k;
    const cx = (cols * k) / 2;
    const cy = h / 2;
    const at = (x: number, y: number): [number, number] => [cx + x * h, cy - y * h];
    const path = (flat: number[]) => {
      c.beginPath();
      for (let i = 0; i < flat.length; i += 2) {
        const [x, y] = at(flat[i], flat[i + 1]);
        if (i === 0) c.moveTo(x, y);
        else c.lineTo(x, y);
      }
      c.closePath();
    };
    c.fillStyle = NAVY;
    path(BRACKET);
    c.fill();
    c.fillStyle = ORANGE;
    path(G);
    c.fill();
    for (const [x, y, s] of HOLES) {
      const [px, py] = at(x - s / 2, y + s / 2);
      c.clearRect(px, py, s * h, s * h);
    }
    for (const [x, y, s] of PIXELS) {
      const [px, py] = at(x - s / 2, y + s / 2);
      c.fillRect(px, py, s * h, s * h);
    }
  });
}

const MADE = new Map<ShapeId, PixelCell[]>();

/** Each shape is drawn once, the first time it is asked for. */
export function shape(id: ShapeId): PixelCell[] {
  let cells = MADE.get(id);
  if (!cells) {
    cells = { websites, assistants, software, brands }[id]();
    MADE.set(id, cells);
  }
  return cells;
}

/** The widest and tallest any shape gets, in cells, so they all share one size of square. */
export const SHAPE_BOX = { cols: 44, rows: 31 };

/** Repeatable noise from a number: the same cell always gets the same wobble. */
export const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
