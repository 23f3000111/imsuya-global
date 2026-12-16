"use client";

import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/data/projects";
import { useT } from "@/i18n";

/**
 * A project, shown as the site itself at its own proportions. It opens our own
 * page about the work; the live site is one step further on.
 */
export function ProjectCard({
  project,
  className = "",
  eager = false,
  sizes = "(max-width: 768px) 100vw, 50vw",
}: {
  project: Project;
  className?: string;
  eager?: boolean;
  sizes?: string;
}) {
  const t = useT();
  return (
    <Link href={`/portfolio/${project.slug}`} className={`group block ${className}`}>
      <div className="relative aspect-[1600/748] overflow-hidden rounded-[20px] bg-mist shadow-[0_0_0_1px_rgba(8,29,56,0.1)] transition-shadow duration-300 group-hover:shadow-[0_0_0_1px_rgba(8,29,56,0.1),0_30px_60px_-30px_rgba(8,29,56,0.5)] lg:rounded-[28px]">
        {project.image && (
          <Image
            src={project.image}
            alt={`${project.name} website by Imsuya Global`}
            fill
            sizes={sizes}
            loading={eager ? "eager" : "lazy"}
            className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-[1.025]"
          />
        )}
      </div>
      <div className="mt-4 flex items-baseline justify-between gap-4 lg:mt-5">
        <h3 className="text-[1.25rem] font-semibold leading-tight tracking-[-0.025em] lg:text-[1.5rem]">
          <span className="bg-[linear-gradient(var(--coral),var(--coral))] bg-[length:0%_3px] bg-[position:0_100%] bg-no-repeat pb-1 transition-[background-size] duration-300 group-hover:bg-[length:100%_3px]">
            {project.name}
          </span>
        </h3>
        <p className="text-right text-[0.9375rem] text-muted">
          {project.variant ? `${t(project.variant)}, ` : ""}
          {t(project.sector)}
        </p>
      </div>
    </Link>
  );
}
