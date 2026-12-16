/* eslint-disable @next/next/no-img-element -- an SVG needs no image service */

/** The official logo, traced from the 15,387px original so it is sharp at any size. */
export function Logo({ tone = "navy", className = "" }: { tone?: "navy" | "white"; className?: string }) {
  return (
    <img
      src={tone === "white" ? "/brand/logo-white.svg" : "/brand/logo.svg"}
      alt="Imsuya Global"
      width={1033}
      height={200}
      className={`w-auto ${className}`}
    />
  );
}
