import * as THREE from "three";
import { loadImage } from "./pictures";

/**
 * What the objects reflect: a white photographic studio, five soft lights in a
 * pale room.
 *
 * It was worked out once and saved as a picture (three.js's own prefiltered
 * layout, brightness stored as sRGB over a ceiling of 3.2). Working it out in
 * the visitor's browser meant compiling a heavy shader before anything could
 * be drawn, which froze a first visit for up to a second.
 */
const CEILING = 3.2;

let ready: Promise<THREE.Texture | null> | null = null;

function load(): Promise<THREE.Texture | null> {
  ready ??= loadImage("/3d/studio.png")
    .then((img) => {
      const t = new THREE.Texture(img);
      t.mapping = THREE.CubeUVReflectionMapping;
      t.colorSpace = THREE.SRGBColorSpace;
      t.minFilter = THREE.LinearFilter;
      t.magFilter = THREE.LinearFilter;
      t.generateMipmaps = false;
      t.flipY = false;
      t.needsUpdate = true;
      return t;
    })
    .catch(() => {
      ready = null;
      return null;
    });
  return ready;
}

export async function lightStudio(scene: THREE.Scene) {
  const room = await load();
  if (!room) return;
  scene.environment = room;
  scene.environmentIntensity = CEILING;
}
