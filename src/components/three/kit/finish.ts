import * as THREE from "three";

/**
 * The studio's finishes. Three paints and one metal, shared by every object,
 * so a badge on the team page and the logo on the home page are plainly made
 * by the same hands.
 */
export const NAVY = "#081d38";
export const ORANGE = "#f04e23";
export const WHITE = "#f7f9fc";

type Finishes = {
  orange: THREE.MeshPhysicalMaterial;
  navy: THREE.MeshPhysicalMaterial;
  white: THREE.MeshPhysicalMaterial;
  steel: THREE.MeshStandardMaterial;
  wire: THREE.MeshStandardMaterial;
  black: THREE.MeshPhysicalMaterial;
  glass: THREE.MeshPhysicalMaterial;
};

let made: Finishes | null = null;

export function finishes(): Finishes {
  made ??= {
    // Painted a touch deeper than the brand values: the studio's white light
    // brings the lit faces up to #F04E23 and #081D38 exactly.
    orange: new THREE.MeshPhysicalMaterial({ color: "#ef3c00", roughness: 0.5, specularIntensity: 0.35, clearcoat: 0.35, clearcoatRoughness: 0.22, envMapIntensity: 0.6 }),
    navy: new THREE.MeshPhysicalMaterial({ color: "#04162f", roughness: 0.5, specularIntensity: 0.35, clearcoat: 0.3, clearcoatRoughness: 0.2, envMapIntensity: 0.5 }),
    white: new THREE.MeshPhysicalMaterial({ color: WHITE, roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.24, envMapIntensity: 0.8, emissive: "#ffffff", emissiveIntensity: 0.14 }),
    steel: new THREE.MeshStandardMaterial({ color: "#b9c2d0", roughness: 0.24, metalness: 1, envMapIntensity: 1.1 }),
    wire: new THREE.MeshStandardMaterial({ color: NAVY, roughness: 0.5, metalness: 0.3 }),
    black: new THREE.MeshPhysicalMaterial({ color: "#0a0f18", roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 0.9 }),
    glass: new THREE.MeshPhysicalMaterial({ color: "#ffffff", roughness: 0.06, transparent: true, opacity: 0.07, envMapIntensity: 1.3, depthWrite: false }),
  };
  return made;
}

/** A lit screen: the picture in its true colours, unaffected by the room. */
export const screen = (map: THREE.Texture) => new THREE.MeshBasicMaterial({ map, toneMapped: false });
