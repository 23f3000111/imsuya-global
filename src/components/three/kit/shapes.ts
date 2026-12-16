import * as THREE from "three";
import { toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";

/** Shapes already made, so thirteen identical pegs are cut once. */
const cut = new Map<string, THREE.BufferGeometry>();
function once(name: string, make: () => THREE.BufferGeometry) {
  let g = cut.get(name);
  if (!g) cut.set(name, (g = make()));
  return g;
}

/** A rectangle with round corners, centred on the origin. */
export function roundRect(w: number, h: number, r: number): THREE.Shape {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  const k = Math.min(r, w / 2, h / 2);
  s.moveTo(x + k, y);
  s.lineTo(x + w - k, y);
  s.absarc(x + w - k, y + k, k, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - k);
  s.absarc(x + w - k, y + h - k, k, 0, Math.PI / 2, false);
  s.lineTo(x + k, y + h);
  s.absarc(x + k, y + h - k, k, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + k);
  s.absarc(x + k, y + k, k, Math.PI, Math.PI * 1.5, false);
  return s;
}

/** A flat panel with round corners, its picture filling it edge to edge. */
export const roundPlane = (w: number, h: number, r: number) => once(`plane ${w} ${h} ${r}`, () => flat(w, h, r));

function flat(w: number, h: number, r: number): THREE.BufferGeometry {
  const g = new THREE.ShapeGeometry(roundRect(w, h, r), 10);
  const pos = g.attributes.position;
  const uv = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i++) {
    uv[i * 2] = pos.getX(i) / w + 0.5;
    uv[i * 2 + 1] = pos.getY(i) / h + 0.5;
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return g;
}

/** Give a flat shape thickness and a soft edge that catches the light. */
export function solid(
  shape: THREE.Shape | THREE.Shape[],
  depth: number,
  bevel = 0.02,
  { steps = 4, curve = 10, crease = 0.7 }: { steps?: number; curve?: number; crease?: number } = {}
): THREE.BufferGeometry {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.0001, depth - bevel * 2),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: steps,
    curveSegments: curve,
  });
  g.translate(0, 0, -(depth - bevel * 2) / 2);
  return toCreasedNormals(g, crease);
}

/** A device body: a slab with round corners and a soft edge. */
export const slab = (w: number, h: number, d: number, r: number, bevel = 0.02) =>
  once(`slab ${w} ${h} ${d} ${r} ${bevel}`, () => solid(roundRect(w, h, r), d, bevel, { curve: 12 }));

/** A round slab facing the viewer: a disc with a soft edge, turned like a plate. */
export const disc = (radius: number, depth: number, bevel: number, steps = 5) =>
  once(`disc ${radius} ${depth} ${bevel} ${steps}`, () => {
    const h = depth / 2;
    // The extra point beside each rim keeps the faces shaded flat.
    const edge = [new THREE.Vector2(0, -h), new THREE.Vector2(radius - bevel - 0.002, -h), new THREE.Vector2(radius - bevel, -h)];
    for (let i = 1; i <= steps; i++) {
      const a = (i / steps) * (Math.PI / 2);
      edge.push(new THREE.Vector2(radius - bevel + Math.sin(a) * bevel, -h + bevel - Math.cos(a) * bevel));
    }
    for (let i = 0; i <= steps; i++) {
      const a = (i / steps) * (Math.PI / 2);
      edge.push(new THREE.Vector2(radius - bevel + Math.cos(a) * bevel, h - bevel + Math.sin(a) * bevel));
    }
    edge.push(new THREE.Vector2(radius - bevel - 0.002, h), new THREE.Vector2(0, h));
    return new THREE.LatheGeometry(edge, 96).rotateX(Math.PI / 2);
  });

/** A run of numbers [x0, y0, x1, y1, ...] as a closed shape. */
export function polygon(flat: number[], scale = 1): THREE.Shape {
  const s = new THREE.Shape();
  for (let i = 0; i < flat.length; i += 2) {
    if (i === 0) s.moveTo(flat[0] * scale, flat[1] * scale);
    else s.lineTo(flat[i] * scale, flat[i + 1] * scale);
  }
  s.closePath();
  return s;
}
