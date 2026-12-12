import type { Shot } from "@/lib/data";
import { src, srcSet } from "@/lib/data";

/** Tone placeholder + responsive image, as on the original (.home-ph). App screens render inside a phone mockup. */
export function Ph({ shot, sizes, className = "", style, eager }: { shot: Shot; sizes: string; className?: string; style?: React.CSSProperties; eager?: boolean }) {
  if (shot.art) {
    return (
      <span className={`home-ph home-ph--art ${className}`} style={{ ["--tone" as string]: shot.tone, ...style }}>
        <img src={shot.art} alt="Custom app: from your idea to a launched app" loading={eager ? "eager" : "lazy"} decoding="async" />
      </span>
    );
  }
  if (shot.screen) {
    return (
      <span className={`home-ph home-ph--mock ${className}`} style={{ ["--tone" as string]: shot.tone, ...style }}>
        <span className="mock-phone">
          <img src={shot.screen} alt={`${shot.project} app screen`} loading={eager ? "eager" : "lazy"} decoding="async" />
        </span>
      </span>
    );
  }
  return (
    <span className={`home-ph ${className}`} style={{ ["--tone" as string]: shot.tone, ["--focus" as string]: shot.focus, ...style }}>
      <img src={src(shot)} srcSet={srcSet(shot)} sizes={sizes} alt={shot.project} loading={eager ? "eager" : "lazy"} decoding="async" />
    </span>
  );
}
