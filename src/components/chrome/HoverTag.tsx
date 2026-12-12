"use client";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { spring, tokens } from "@/lib/motion";

/** Cursor follower: shows on any element with [data-hover-tag]. */
export function HoverTag() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const el = ref.current!;
    const xTo = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3" });
    const m = spring(tokens.micro);
    let shown = false;
    gsap.set(el, { scale: 0.6, opacity: 0 });
    const move = (e: PointerEvent) => {
      xTo(e.clientX + 14);
      yTo(e.clientY + 18);
      const t = (e.target as Element | null)?.closest?.<HTMLElement>("[data-hover-tag]");
      if (t) {
        const label = `[ ${t.dataset.hoverTag} ]`;
        if (el.textContent !== label) el.textContent = label;
        if (!shown) { shown = true; gsap.to(el, { opacity: 1, scale: 1, ...m, overwrite: "auto" }); }
      } else if (shown) {
        shown = false;
        gsap.to(el, { opacity: 0, scale: 0.6, duration: 0.2, ease: "power2.in", overwrite: "auto" });
      }
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);
  return <div className="hover-tag" ref={ref} aria-hidden />;
}
