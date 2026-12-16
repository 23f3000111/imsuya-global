/**
 * A headline set in lines, with the studio's one habit: the word that carries
 * the promise is in the brand orange. Name words in `accent`, or leave it off
 * and the last word takes the colour.
 */
export function Headline({
  as: Tag = "h2",
  lines,
  accent,
  plain = false,
  className = "",
  accentClassName = "text-coral",
}: {
  as?: "h1" | "h2" | "h3" | "p";
  lines: string[];
  accent?: string[];
  /** No orange at all, for a line on an orange ground. */
  plain?: boolean;
  className?: string;
  accentClassName?: string;
}) {
  const bare = (w: string) => w.replace(/[^\p{L}\p{N}]/gu, "").toLowerCase();
  const wanted = accent ? new Set(accent.map(bare)) : null;

  return (
    <Tag className={className}>
      {lines.map((line, i) => {
        const words = line.split(" ");
        return (
          <span key={i} className="block">
            {/* A real space between lines, or a screen reader runs them together. */}
            {i > 0 ? " " : null}
            {words.map((word, w) => {
              const lit = !plain && (wanted ? wanted.has(bare(word)) : i === lines.length - 1 && w === words.length - 1);
              return (
                <span key={w} className={lit ? accentClassName : undefined}>
                  {word}
                  {w < words.length - 1 ? " " : ""}
                </span>
              );
            })}
          </span>
        );
      })}
    </Tag>
  );
}
