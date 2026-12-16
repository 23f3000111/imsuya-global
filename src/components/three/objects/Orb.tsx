"use client";

import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/** 3D simplex noise, Ashima Arts and Stefan Gustavson, MIT. */
const NOISE = /* glsl */ `
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);
  vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
  float n_=.142857142857;vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);
  vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(h,vec4(0.));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;
  return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}`;

const VERTEX = /* glsl */ `
uniform float uTime; uniform float uLevel;
varying vec3 vN; varying vec3 vV; varying vec3 vP;
${NOISE}
void main(){
  vec3 n=normalize(position);
  // Speech pushes the surface about; at rest it barely breathes.
  float d=snoise(n*1.5+vec3(0.,uTime*.55,uTime*.3))*(.006+.05*uLevel);
  vec3 p=position+n*d;
  vP=n;
  vec4 mv=modelViewMatrix*vec4(p,1.);
  vN=normalize(normalMatrix*normalize(normal+n*d*.6));
  vV=normalize(-mv.xyz);
  gl_Position=projectionMatrix*mv;
}`;

const FRAGMENT = /* glsl */ `
uniform float uTime; uniform float uLevel; uniform float uDim;
uniform vec3 uDeep; uniform vec3 uEdge; uniform vec3 uGlow; uniform vec3 uCore;
varying vec3 vN; varying vec3 vV; varying vec3 vP;

// One strand of the voice: a line across the glass, busy like a sound wave
// rather than a single curve, taller in the middle than at the ends.
float strand(vec2 p,float speed,float waves,float shift,float tall){
  float swell=pow(max(1.-p.x*p.x*1.02,0.),1.35);
  float beat=.62+.38*sin(p.x*2.3+shift*2.+uTime*speed*.45);
  float y=sin(p.x*waves+uTime*speed+shift)*swell*beat*tall;
  y+=sin(p.x*waves*1.83-uTime*speed*1.3+shift*1.7)*swell*tall*.38;
  return abs(p.y-y);
}

void main(){
  vec3 n=normalize(vN); vec3 v=normalize(vV);
  float facing=max(dot(n,v),0.);
  float rim=1.-facing;

  // Thick glass magnifies what is inside it, most at the middle.
  vec2 p=n.xy*(1.22-.26*facing);
  float tall=.20+.30*uLevel;

  vec3 col=mix(uDeep,uEdge,pow(rim,1.7)*.9);
  col=mix(col,uEdge,smoothstep(.1,-1.1,p.y)*.35);

  float d1=strand(p,1.9,7.4,0.,tall);
  float d2=strand(p,-1.5,5.6,2.1,tall*.86);
  float d3=strand(p,1.1,9.2,4.2,tall*.6);
  float fade=smoothstep(1.,.35,abs(p.x));
  float halo=(exp(-d1*12.)+exp(-d2*14.)*.7+exp(-d3*13.)*.5)*fade;
  float hot=(exp(-d1*64.)+exp(-d2*74.)*.65+exp(-d3*80.)*.5)*fade;
  col=mix(col,uGlow,clamp(halo*(.5+.5*uLevel),0.,.96));
  col=mix(col,uCore,clamp(hot*(.75+.5*uLevel),0.,1.));

  // The room in the glass: one soft box upper left, a thin strip low right.
  vec3 r=reflect(-v,n);
  float box=smoothstep(.83,.93,dot(r,normalize(vec3(-.52,.74,.5))));
  float strip=smoothstep(.955,.985,dot(r,normalize(vec3(.8,-.34,.42))));
  col+=vec3(1.)*box*.34+vec3(1.)*strip*.16;
  col+=vec3(1.)*pow(rim,5.)*.28;

  col=mix(col,uEdge,uDim*.55);
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
}`;

export type OrbTone = "ember" | "night" | "pearl";

/** Glass, its edge, the voice and its hottest line: the brand's three colours, dealt differently. */
const TONES: Record<OrbTone, [string, string, string, string]> = {
  ember: ["#ee4413", "#ff8a5f", "#ffd2bf", "#ffffff"],
  night: ["#04132a", "#1d4379", "#f04e23", "#ffe4d8"],
  pearl: ["#ffffff", "#c3cfe3", "#f58257", "#f04e23"],
};

/**
 * The voice. A glass ball with a line of sound running through it; `level`
 * (0 to 1) is how loudly it is speaking right now.
 */
export function Orb({
  radius = 1,
  tone = "night",
  toneRef,
  level,
  dim = 0,
}: {
  radius?: number;
  tone?: OrbTone;
  /** For a scene that decides the moment of the change itself. */
  toneRef?: MutableRefObject<OrbTone>;
  level?: MutableRefObject<number>;
  dim?: number;
}) {
  const heard = useRef(0);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        uniforms: {
          uTime: { value: 0 },
          uLevel: { value: 0 },
          uDim: { value: 0 },
          uDeep: { value: new THREE.Color(TONES.night[0]) },
          uEdge: { value: new THREE.Color(TONES.night[1]) },
          uGlow: { value: new THREE.Color(TONES.night[2]) },
          uCore: { value: new THREE.Color(TONES.night[3]) },
        },
      }),
    []
  );
  const want = useRef({ tone: "" as OrbTone | "", colors: TONES.night.map((c) => new THREE.Color(c)) });
  const first = useRef(true);

  useEffect(() => () => material.dispose(), [material]);

  useFrame(({ clock }, delta) => {
    const u = material.uniforms;
    const dt = Math.min(delta, 1 / 20);
    const k = first.current ? 1 : 1 - Math.pow(0.015, dt);
    first.current = false;
    const now = toneRef ? toneRef.current : tone;
    if (want.current.tone !== now) want.current = { tone: now, colors: TONES[now].map((c) => new THREE.Color(c)) };
    const to = want.current.colors;
    heard.current += ((level?.current ?? 0) - heard.current) * (1 - Math.pow(0.0005, dt));
    u.uTime.value = clock.elapsedTime + heard.current * 0.4;
    u.uLevel.value = heard.current;
    u.uDim.value += (dim - u.uDim.value) * k;
    (u.uDeep.value as THREE.Color).lerp(to[0], k);
    (u.uEdge.value as THREE.Color).lerp(to[1], k);
    (u.uGlow.value as THREE.Color).lerp(to[2], k);
    (u.uCore.value as THREE.Color).lerp(to[3], k);
  });

  return (
    <mesh scale={radius} material={material} castShadow>
      <sphereGeometry args={[1, 72, 56]} />
    </mesh>
  );
}
