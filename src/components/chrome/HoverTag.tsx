"use client";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { spring, tokens } from "@/lib/motion";

/** Cursor follower: a minimal pill (label + arrow) shown on any element with [data-hover-tag]. */
export function HoverTag() {
  const ref = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLSpanElement>(null);
  const icon = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const el = ref.current!;
    const xTo = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3" });
    const m = spring(tokens.micro);
    let shown = false;
    gsap.set(el, { scale: 0.7, opacity: 0 });
    const move = (e: PointerEvent) => {
      xTo(e.clientX + 16);
      yTo(e.clientY + 16);
      const t = (e.target as Element | null)?.closest?.<HTMLElement>("[data-hover-tag]");
      if (t) {
        const label = t.dataset.hoverTag ?? "";
        if (text.current!.textContent !== label) {
          text.current!.textContent = label;
          gsap.fromTo(icon.current, { rotate: -45 }, { rotate: 0, ...m });
        }
        if (!shown) { shown = true; gsap.to(el, { opacity: 1, scale: 1, ...m, overwrite: "auto" }); }
      } else if (shown) {
        shown = false;
        gsap.to(el, { opacity: 0, scale: 0.7, duration: 0.2, ease: "power2.in", overwrite: "auto" });
      }
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);
  return (
    <div className="hover-tag" ref={ref} aria-hidden>
      <span className="hover-tag__text" ref={text} />
      <span className="hover-tag__icon" ref={icon}>
        <svg viewBox="0 0 12 12" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 9 9 3M4 3h5v5" />
        </svg>
      </span>
    </div>
  );
}
