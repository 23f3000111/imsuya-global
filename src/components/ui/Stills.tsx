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
      {/* eslint-disable-next-line @next/next/no-img-element -- art direction: two different pictures, not two sizes of one */}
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

/** The voice, drawn flat. */
export function OrbStill() {
  return (
    <span className="absolute inset-[8%] flex items-center justify-center rounded-full bg-[radial-gradient(circle_at_34%_26%,#2b5590,#0c2547_42%,#04132a)] shadow-[0_50px_90px_-40px_rgba(8,29,56,0.6)]">
      <svg viewBox="0 0 200 60" className="w-[72%] fill-none stroke-coral" strokeWidth="3" strokeLinecap="round">
        <path d="M4 30c16 0 18-16 32-16s18 32 34 32 18-40 32-40 18 40 32 40 16-28 30-28 16 12 32 12" />
        <path d="M4 30c18 0 20 10 34 10s18-24 32-24 18 30 32 30 18-30 32-30 18 22 32 22 14-8 30-8" className="stroke-white/60" strokeWidth="1.5" />
      </svg>
    </span>
  );
}
