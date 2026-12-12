"use client";
import { useEffect } from "react";
import { gsap } from "@/lib/gsap";
import { reducedMotion, spring, tokens } from "@/lib/motion";

/** Words wrapped in masks; animated by useReveals when [data-reveal-lines] enters. */
export function Lines({ text, as: Tag = "p", className, style }: { text: string; as?: "p" | "h2" | "h3" | "span"; className?: string; style?: React.CSSProperties }) {
  const words = text.split(" ");
  return (
    <Tag className={className} style={style} data-reveal-lines aria-label={text}>
      {words.map((w, i) => (
        <span key={i} aria-hidden>
          <span className="mask-word"><span>{w}</span></span>
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </Tag>
  );
}

export function useReveals(ref: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const root = ref.current;
    if (!root || reducedMotion()) return;
    const r = spring(tokens.reveal);
    const ctx = gsap.context(() => {
      root.querySelectorAll<HTMLElement>("[data-reveal-lines]").forEach((el) => {
        const w = el.querySelectorAll(".mask-word > span");
        gsap.set(w, { yPercent: 105 });
        gsap.to(w, { yPercent: 0, stagger: 0.018, delay: 0.1, ...r, scrollTrigger: { trigger: el, start: "top 88%", once: true } });
      });
      root.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.set(el, { y: "1.2em", opacity: 0 });
        gsap.to(el, { y: 0, opacity: 1, ...r, scrollTrigger: { trigger: el, start: "top 88%", once: true } });
      });
    }, root);
    return () => ctx.revert();
  }, [ref]);
}

export function Label({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <div className="home-label">
      <span className="home-label__n">{n}</span>
      <span>{children}</span>
    </div>
  );
}
