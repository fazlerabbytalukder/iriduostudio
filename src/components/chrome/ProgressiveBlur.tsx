"use client";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { spring, tokens } from "@/lib/motion";

const smoothstep = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };

export function ProgressiveBlur() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const state = { k: 0 };
    let target = -1;
    const s = spring(tokens.smooth);
    const update = () => {
      const vh = innerHeight;
      const y = scrollY;
      const toBottom = document.documentElement.scrollHeight - (y + vh);
      const k = Math.min(smoothstep(y / (vh * 0.12)), smoothstep(toBottom / (vh * 0.2)));
      const r = Math.round(k * 100) / 100;
      if (r === target) return;
      target = r;
      gsap.to(state, { k: r, ...s, overwrite: true, onUpdate: () => el.style.setProperty("--blur-k", state.k.toFixed(3)) });
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => { window.removeEventListener("scroll", update); window.removeEventListener("resize", update); };
  }, []);
  return (
    <div className="pblur" ref={ref} aria-hidden>
      <div /><div /><div /><div /><div />
    </div>
  );
}
