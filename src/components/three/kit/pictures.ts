import * as THREE from "three";

export { sized } from "@/lib/images";

const cache = new Map<string, Promise<HTMLImageElement>>();

export function loadImage(src: string): Promise<HTMLImageElement> {
  let hit = cache.get(src);
  if (!hit) {
    hit = new Promise((resolve, reject) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => resolve(img);
      img.onerror = () => {
        cache.delete(src);
        reject(new Error(`could not load ${src}`));
      };
      img.src = src;
    });
    cache.set(src, hit);
  }
  return hit;
}

/**
 * A drawing used as a surface. It shows at once with whatever can be drawn
 * straight away, and draws again when its pictures arrive, so a scene never
 * waits on the network.
 */
export function picture(
  w: number,
  h: number,
  draw: (c: CanvasRenderingContext2D, images: (HTMLImageElement | null)[]) => void,
  sources: string[] = []
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const c = canvas.getContext("2d")!;
  const images: (HTMLImageElement | null)[] = sources.map(() => null);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  const paint = () => {
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, w, h);
    draw(c, images);
    texture.needsUpdate = true;
  };
  // For drawings that carry something live, like a typed address.
  texture.userData.paint = paint;
  paint();
  sources.forEach((src, i) =>
    loadImage(src)
      .then((img) => {
        images[i] = img;
        paint();
      })
      .catch(() => {})
  );
  // Type drawn before Rubik arrives would be set in the fallback face.
  if (document.fonts?.status !== "loaded") document.fonts?.ready.then(paint).catch(() => {});
  return texture;
}

/** Rubik, under the generated name next/font gives it. */
export function face(weight: number, px: number): string {
  const family = getComputedStyle(document.documentElement).getPropertyValue("--font-rubik").trim() || "sans-serif";
  return `${weight} ${px}px ${family}`;
}

/** Fill a box with a picture, cropping what doesn't fit, from the top. */
export function cover(
  c: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  focusX = 0.5,
  focusY = 0
) {
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const sw = w / scale;
  const sh = h / scale;
  c.drawImage(img, (img.naturalWidth - sw) * focusX, (img.naturalHeight - sh) * focusY, sw, sh, x, y, w, h);
}

export function rounded(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}
