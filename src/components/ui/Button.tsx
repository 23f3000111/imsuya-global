import type { ReactNode } from "react";
import Link from "next/link";

export type ButtonTone = "coral" | "navy" | "white" | "line" | "line-white";

/** One button, five grounds. It says what happens when it is pressed. */
export function Button({
  href,
  children,
  tone = "navy",
  className = "",
  external = false,
}: {
  href: string;
  children: ReactNode;
  tone?: ButtonTone;
  className?: string;
  external?: boolean;
}) {
  const cls = `btn btn-${tone} ${className}`;
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={cls}>
      {children}
    </Link>
  );
}
