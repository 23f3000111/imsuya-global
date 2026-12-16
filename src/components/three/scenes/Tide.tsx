"use client";

import { useEffect, useMemo, useRef, type MutableRefObject, type ReactNode, type RefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { restHand, useHand, type Grip } from "../kit/useHand";
import { Stage, VIEW } from "../kit/Stage";
import { Orb, type OrbTone } from "../objects/Orb";

/*
 * The assistants' header. Coloured liquid fills part of the page; choosing
 * another assistant sends it across, where it slops against the far side and
 * settles. The edge is a row of weights on springs, each tugging its
 * neighbours, so it moves the way a tray of water does, and a pointer dragged
 * through it leaves ripples.
 */

export type Flow = {
  /** Which way it has settled: from the left, from the right, or all of it. */
  side: "start" | "end" | "full";
  color: string;
  light: string;
  deep: string;
  orb: OrbTone;
};

const N = 40;
const DROPS = 9;

const FRAGMENT = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform float uEdge[${N}];
uniform vec3 uDrop[${DROPS}];
uniform float uSide; uniform float uAspect; uniform float uTall; uniform float uTime;
uniform vec3 uColor; uniform vec3 uLight; uniform vec3 uDeep;

float edge(float y){
  float f=clamp(y,0.,1.)*float(${N - 1}); int i=int(floor(f)); float t=fract(f);
  float a=uEdge[max(i-1,0)]; float b=uEdge[i]; float c=uEdge[min(i+1,${N - 1})]; float d=uEdge[min(i+2,${N - 1})];
  return b+.5*t*(c-a+t*(2.*a-5.*b+4.*c-d+t*(3.*(b-c)+d-a)));
}
float smax(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return max(a,b)+h*h*k*.25; }

// How far inside the liquid this point is, in units of the page's height.
float field(vec2 uv){
  vec2 q=uTall>.5?vec2(1.-uv.y,uv.x):uv;
  float len=uTall>.5?1.:uAspect; float wide=uTall>.5?uAspect:1.;
  float e=edge(q.y); float s=(edge(q.y+.008)-edge(q.y-.008))/.016*(len/wide);
  float d=(e-q.x)*uSide*len/sqrt(1.+s*s);
  vec2 p=vec2(uv.x*uAspect,uv.y);
  for(int i=0;i<${DROPS};i++){ if(uDrop[i].z>.001) d=smax(d,uDrop[i].z-distance(p,uDrop[i].xy),.07); }
  return d;
}

void main(){
  float d=field(vUv);
  float px=fwidth(d);
  float body=smoothstep(-px,px,d);

  // Paper, with the soft shadow a thick liquid throws on it.
  vec3 page=vec3(1.);
  float near=field(vUv+vec2(-.010/uAspect,.018));
  page=mix(page,vec3(.031,.114,.220),smoothstep(-.07,.03,near)*.2);

  // The liquid: slow broad light across it, a bright lip where it curves over.
  float drift=sin(vUv.x*2.6+uTime*.21)*.5+sin(vUv.y*2.1-uTime*.17+vUv.x*1.4)*.5;
  vec3 col=mix(uColor,uLight,smoothstep(.1,1.9,drift+vUv.y*.9)*.42);
  col=mix(col,uDeep,smoothstep(.35,-.55,vUv.y+drift*.22)*.55);
  float lip=exp(-pow((d-.017)/.0085,2.));
  float shade=exp(-pow((d-.004)/.0065,2.));
  col=mix(col,uDeep,shade*.4);
  col+=mix(uLight*1.5,vec3(1.),.22)*lip*.34;
  col+=uLight*exp(-max(d,0.)*16.)*.07;

  gl_FragColor=vec4(mix(page,col,body),1.);
  #include <colorspace_fragment>
}`;

const VERTEX = /* glsl */ `varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,.9999,1.); }`;

type Drop = { x: number; y: number; vx: number; vy: number; r: number };

function Liquid({
  host,
  flow,
  still,
  level,
  split,
  onTap,
  onTurn,
}: {
  host: RefObject<HTMLElement | null>;
  flow: Flow;
  still: boolean;
  level: MutableRefObject<number>;
  /** On a phone, how far down the page the liquid reaches: 0 to 1. */
  split: RefObject<number>;
  onTap: () => void;
  /** The page is covered and the new colour is about to draw back. */
  onTurn: () => void;
}) {
  const size = useThree((s) => s.size);
  const aspect = size.width / Math.max(1, size.height);
  const tall = aspect < 0.9;

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        depthWrite: false,
        depthTest: false,
        uniforms: {
          uEdge: { value: new Float32Array(N).fill(-0.15) },
          uDrop: { value: Array.from({ length: DROPS }, () => new THREE.Vector3(0, 0, 0)) },
          uSide: { value: 1 },
          uAspect: { value: 1 },
          uTall: { value: 0 },
          uTime: { value: 0 },
          uColor: { value: new THREE.Color(flow.color) },
          uLight: { value: new THREE.Color(flow.light) },
          uDeep: { value: new THREE.Color(flow.deep) },
        },
      }),
    [] // eslint-disable-line react-hooks/exhaustive-deps -- colours are eased in below
  );
  useEffect(() => () => material.dispose(), [material]);

  const sim = useRef({
    x: new Float32Array(N).fill(-0.15),
    v: new Float32Array(N),
    side: 1,
    /** Crossing to the other side, or filled and waiting to drain back. */
    phase: "rest" as "rest" | "fill" | "drain",
    to: flow,
    shown: flow,
    drops: [] as Drop[],
    at: new THREE.Vector2(0, 0),
    speed: new THREE.Vector2(0, 0),
    size: 1,
    sizeV: 0,
    started: false,
  });
  const orb = useRef<THREE.Group>(null);
  const tone = useRef<OrbTone>(flow.orb);
  const colors = useMemo(
    () => ({ c: new THREE.Color(flow.color), l: new THREE.Color(flow.light), d: new THREE.Color(flow.deep) }),
    [] // eslint-disable-line react-hooks/exhaustive-deps
  );
  const grip = useRef<Grip[]>([]);

  const settle = (f: Flow) => (f.side === "full" ? 1.14 : tall ? split.current : 0.5);
  const direction = (f: Flow) => (tall ? 1 : f.side === "end" ? -1 : 1);

  useEffect(() => {
    const s = sim.current;
    if (!s.started) {
      s.started = true;
      s.side = direction(flow);
      const from = s.side > 0 ? -0.15 : 1.15;
      s.x.fill(still ? (s.side > 0 ? settle(flow) : 1 - settle(flow)) : from);
      s.to = flow;
      s.shown = flow;
      s.phase = "drain";
      if (!still) for (let i = 0; i < N; i++) s.v[i] = s.side * (1.2 + Math.sin(i * 0.42) * 0.7 + Math.sin(i * 0.17 + 1) * 0.5);
      return;
    }
    if (s.to === flow) return;
    s.to = flow;
    if (still) {
      s.side = direction(flow);
      s.shown = flow;
      tone.current = flow.orb;
      s.x.fill(s.side > 0 ? settle(flow) : 1 - settle(flow));
      s.v.fill(0);
      s.phase = "rest";
      onTurn();
      return;
    }
    s.phase = "fill";
    // The push-off: uneven, so the front arrives as a wave and not a wall.
    const seed = Math.random() * 10;
    for (let i = 0; i < N; i++) {
      const k = i / (N - 1);
      s.v[i] += s.side * (0.9 + Math.sin(k * 7.2 + seed) * 0.75 + Math.sin(k * 3.1 + seed * 2) * 0.55);
    }
    for (let i = 0; i < DROPS; i++) {
      const y = Math.random();
      const e = s.x[Math.round(y * (N - 1))];
      s.drops.push(
        tall
          ? { x: y * aspect, y: 1 - e, vx: (Math.random() - 0.5) * 0.5, vy: -(0.9 + Math.random() * 1.4), r: 0.012 + Math.random() * 0.026 }
          : { x: e * aspect, y, vx: s.side * (1.3 + Math.random() * 2.2), vy: (Math.random() - 0.35) * 0.9, r: 0.012 + Math.random() * 0.028 }
      );
    }
    s.drops = s.drops.slice(-DROPS);
  });

  const hand = useHand({
    host,
    grips: () => grip.current,
    onPick: onTap,
    onLetGo: () => {
      sim.current.speed.set(THREE.MathUtils.clamp(hand.current.vx, -30, 30), THREE.MathUtils.clamp(hand.current.vy, -30, 30));
    },
  });

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 1 / 24);
    const t = clock.elapsedTime;
    const s = sim.current;
    const u = material.uniforms;
    const h = hand.current;
    const W = aspect * VIEW;

    const want = s.phase === "fill" ? (s.side > 0 ? 1.2 : -0.2) : s.side > 0 ? settle(s.to) : 1 - settle(s.to);

    // The pointer, in the edge's own terms.
    const across = tall ? 0.5 - h.y / VIEW : 0.5 + h.x / W;
    const along = tall ? 0.5 + h.x / W : 0.5 + h.y / VIEW;
    const push = tall ? -h.vy / VIEW : h.vx / W;

    const sub = 4;
    const hdt = dt / sub;
    const pull = s.phase === "fill" ? 17 : 24;
    const calm = s.phase === "fill" ? 2.4 : 3.1;
    for (let n = 0; n < sub; n++) {
      for (let i = 0; i < N; i++) {
        const a = s.x[Math.max(0, i - 1)];
        const b = s.x[Math.min(N - 1, i + 1)];
        let f = (want - s.x[i]) * pull + (a + b - 2 * s.x[i]) * 520 - s.v[i] * calm;
        if (!still && s.phase !== "fill") f += Math.sin(t * 1.1 + i * 0.33) * 0.16 + Math.sin(t * 0.63 - i * 0.19) * 0.14;
        if (h.inside && s.phase !== "fill" && !still) {
          const dy = along - i / (N - 1);
          const dx = across - s.x[i];
          f += push * 26 * Math.exp(-dy * dy * 90) * Math.exp(-dx * dx * 60);
        }
        s.v[i] += f * hdt;
      }
      for (let i = 0; i < N; i++) s.x[i] += s.v[i] * hdt;
    }

    if (s.phase === "fill") {
      // Once every part of the page is covered, the colour can change unseen
      // and the liquid belongs to the other side.
      let least = Infinity;
      for (let i = 0; i < N; i++) least = Math.min(least, s.side > 0 ? s.x[i] : 1 - s.x[i]);
      if (least > 1.015) {
        s.shown = s.to;
        tone.current = s.to.orb;
        const next = direction(s.to);
        if (next !== s.side) {
          s.side = next;
          for (let i = 0; i < N; i++) s.x[i] = next > 0 ? 1 + (s.x[i] + 0.2) * 0.4 : -(s.x[i] - 1) * 0.6;
          for (let i = 0; i < N; i++) s.v[i] *= 0.55;
        }
        s.phase = "drain";
        onTurn();
      }
    }

    colors.c.set(s.shown.color);
    colors.l.set(s.shown.light);
    colors.d.set(s.shown.deep);
    const k = 1 - Math.pow(0.0008, dt);
    (u.uColor.value as THREE.Color).lerp(colors.c, k);
    (u.uLight.value as THREE.Color).lerp(colors.l, k);
    (u.uDeep.value as THREE.Color).lerp(colors.d, k);

    s.drops.forEach((d) => {
      d.vy -= 1.5 * dt;
      d.vx *= 1 - 0.7 * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.r = Math.max(0, d.r - 0.011 * dt);
    });
    s.drops = s.drops.filter((d) => d.r > 0.002 && d.y > -0.1 && d.x > -0.1 && d.x < aspect + 0.1);
    const drops = u.uDrop.value as THREE.Vector3[];
    drops.forEach((v, i) => {
      const d = s.drops[i];
      v.set(d?.x ?? 0, d?.y ?? 0, d?.r ?? 0);
    });

    (u.uEdge.value as Float32Array).set(s.x);
    u.uSide.value = s.side;
    u.uAspect.value = aspect;
    u.uTall.value = tall ? 1 : 0;
    u.uTime.value = still ? 0 : t;

    // The orb floats in the middle of its liquid and is carried along with it.
    const f = s.to;
    const menu = (84 / size.height) * VIEW;
    const rest =
      f.side === "full"
        ? tall
          ? { x: 0, y: 5 - (menu + split.current * VIEW) / 2, r: Math.min(1.45, W * 0.3, (split.current * VIEW - menu) / 2 + 0.1) }
          : { x: W * 0.235, y: 0.15, r: Math.min(2.5, W * 0.145) }
        : tall
          ? // Between the menu and the edge of the liquid, as large as that allows.
            { x: 0, y: 5 - (menu + split.current * VIEW) / 2, r: Math.min(1.25, W * 0.26, (split.current * VIEW - menu) / 2 - 0.2) }
          : { x: f.side === "start" ? -W * 0.25 : W * 0.25, y: 0.5, r: Math.min(1.95, W * 0.115) };
    if (!still) rest.y += Math.sin(t * 0.9) * 0.09;
    if (h.held === 0) {
      s.speed.set((h.hx - s.at.x) * 14, (h.hy - s.at.y) * 14);
    } else {
      s.speed.x += ((rest.x - s.at.x) * 26 - s.speed.x * 5.2) * dt;
      s.speed.y += ((rest.y - s.at.y) * 26 - s.speed.y * 5.2) * dt;
    }
    if (still && h.held !== 0) s.at.set(rest.x, rest.y);
    else s.at.addScaledVector(s.speed, dt);
    s.sizeV += ((rest.r - s.size) * 90 - s.sizeV * 11) * dt;
    s.size = still ? rest.r : s.size + s.sizeV * dt;
    const g = orb.current;
    if (g) {
      g.position.set(s.at.x, s.at.y, 0);
      // Stretched a touch along the way it is going.
      const speed = Math.min(1, s.speed.length() / 40);
      const a = Math.atan2(s.speed.y, s.speed.x);
      g.rotation.z = a;
      g.scale.set(s.size * (1 + speed * 0.22), s.size * (1 - speed * 0.14), s.size);
      (g.children[0] as THREE.Object3D).rotation.z = -a;
    }
    grip.current = [{ id: 0, x: s.at.x, y: s.at.y, z: 0, rx: s.size, ry: s.size }];
    restHand(h, dt);
  });

  return (
    <>
      <mesh material={material} frustumCulled={false} renderOrder={-1}>
        <planeGeometry args={[2, 2]} />
      </mesh>
      <group ref={orb}>
        <group>
          <Voice tone={tone} level={level} />
        </group>
      </group>
    </>
  );
}

/** Follows the liquid's colour change rather than the click that started it. */
function Voice({ tone, level }: { tone: MutableRefObject<OrbTone>; level: MutableRefObject<number> }) {
  return <Orb radius={1} toneRef={tone} level={level} />;
}

export function Tide(props: {
  host: RefObject<HTMLElement | null>;
  flow: Flow;
  still: boolean;
  level: MutableRefObject<number>;
  /** On a phone, how far down the page the liquid reaches: 0 to 1. */
  split: RefObject<number>;
  onTap: () => void;
  onTurn: () => void;
  fallback?: ReactNode;
}) {
  const { fallback, ...rest } = props;
  return (
    <Stage fallback={fallback} wall={false}>
      <Liquid {...rest} />
    </Stage>
  );
}
