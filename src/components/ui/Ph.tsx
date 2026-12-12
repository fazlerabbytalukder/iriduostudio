import type { Shot } from "@/lib/data";
import { src, srcSet } from "@/lib/data";

/** Tone placeholder + responsive image, as on the original (.home-ph). */
export function Ph({ shot, sizes, className = "", style, eager }: { shot: Shot; sizes: string; className?: string; style?: React.CSSProperties; eager?: boolean }) {
  return (
    <span className={`home-ph ${className}`} style={{ ["--tone" as string]: shot.tone, ["--focus" as string]: shot.focus, ...style }}>
      <img src={src(shot)} srcSet={srcSet(shot)} sizes={sizes} alt={shot.project} loading={eager ? "eager" : "lazy"} decoding="async" />
    </span>
  );
}
