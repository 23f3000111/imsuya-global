"use client";

/*
 * Stand-ins for the 3D scenes, for the few browsers that can't draw them. They
 * were photographed from the scenes themselves and are only fetched when they
 * are needed.
 */

/** The whole header scene, lying where the scene would. */
export function SceneStill({ name, fill = false }: { name: string; /** For scenes that colour the page edge to edge. */ fill?: boolean }) {
  return (
    <picture>
      <source media="(max-width: 1023px)" srcSet={`/3d/still/${name}-tall.webp`} />
      <img
        src={`/3d/still/${name}-wide.webp`}
        alt=""
        className={`absolute inset-x-0 top-0 w-full ${
          // The liquid's edge is half way down its picture; stretch it to wherever the words begin.
          fill ? "h-[calc(var(--split,0.5)*200%)] object-fill lg:h-full lg:object-cover" : "h-full object-contain object-top lg:object-right-top"
        }`}
      />
    </picture>
  );
}

/** The assistants' pixel face, drawn flat, for browsers without the 3D one. */
export function BotStill({ tone = "night" }: { tone?: "night" | "ember" | "pearl" }) {
  const [frame, screen, light] = { night: ["#173a68", "#020a16", "#f04e23"], ember: ["#f04e23", "#081d38", "#ffffff"], pearl: ["#f3f6fb", "#081d38", "#f04e23"] }[tone];
  const cells: { c: number; r: number; fill: string }[] = [];
  const near = (c: number, r: number, x0: number, x1: number, y0: number, y1: number) =>
    Math.hypot(c - Math.min(Math.max(c, x0), x1), r - Math.min(Math.max(r, y0), y1));
  for (let r = 0; r < 13; r++)
    for (let c = 0; c < 15; c++) if (near(c, r, 3, 11, 3, 9) <= 3.15) cells.push({ c, r, fill: near(c, r, 4, 10, 4, 8) <= 2.15 ? screen : frame });
  const lit = [[4, 6], [5, 6], [4, 7], [5, 7], [4, 8], [5, 8], [9, 6], [10, 6], [9, 7], [10, 7], [9, 8], [10, 8], [5, 4], [6, 3], [7, 3], [8, 3], [9, 4]];
  return (
    <svg viewBox="-2 -3 19 18" className="absolute inset-[6%] h-[88%] w-[88%]" aria-hidden>
      <rect x={6.6} y={-2.6} width={0.8} height={0.8} rx={0.12} fill={light} />
      <rect x={6.7} y={-1.6} width={0.6} height={1} fill={frame} />
      {[[-1, 5], [-1, 6], [-1, 7], [15, 5], [15, 6], [15, 7]].map(([c, r]) => (
        <rect key={`${c}-${r}`} x={c + 0.08} y={12 - r + 0.08} width={0.84} height={0.84} rx={0.12} fill={frame} />
      ))}
      {cells.map(({ c, r, fill }) => (
        <rect key={`${c}-${r}`} x={c + 0.05} y={12 - r + 0.05} width={0.9} height={0.9} rx={0.13} fill={fill} />
      ))}
      {lit.map(([c, r]) => (
        <rect key={`l${c}-${r}`} x={c + 0.08} y={12 - r + 0.08} width={0.84} height={0.84} rx={0.12} fill={light} />
      ))}
    </svg>
  );
}
