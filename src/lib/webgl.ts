"use client";

import { useSyncExternalStore } from "react";

let able: boolean | null = null;

/** Whether this browser can draw the 3D scenes. Asked once. */
export function hasWebGL(): boolean {
  if (able === null) {
    try {
      const gl = document.createElement("canvas").getContext("webgl2");
      able = Boolean(gl);
      // Browsers allow only so many of these at once.
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      able = false;
    }
  }
  return able;
}

const never = () => () => {};

/** True where the scenes can't be drawn and a picture has to stand in. */
export const useFlat = () =>
  useSyncExternalStore(
    never,
    () => !hasWebGL(),
    () => false
  );
