"use client";
import { useCallback, useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { reducedMotion } from "@/lib/motion";
import { Label, useReveals } from "@/components/ui/Reveal";

const WORD = "launch".split("");
const SPREAD_COLS = [0, 2, 4, 6, 8, 10]; // where each letter waits (grid columns, of 12) before the word assembles
const STEPS = [
  { n: "01", t: "Design", d: "UX flows, UI & clickable prototypes" },
  { n: "02", t: "Build", d: "iOS, Android & cross-platform apps" },
  { n: "03", t: "Launch", d: "Store listing, review & release" },
];
const smoothstep = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };

export function Details() {
  const ref = useRef<HTMLElement>(null);
  const word = useRef<HTMLParagraphElement>(null);
  const spread = useRef<number[]>(WORD.map(() => 0));
  const assemble = useRef(0);
  useReveals(ref);

  const render = useCallback(() => {
    const ls = word.current?.querySelectorAll<HTMLElement>(".kern__l");
    ls?.forEach((l, i) => gsap.set(l, { x: spread.current[i] * (1 - assemble.current) }));
  }, []);

  const layout = useCallback(() => {
    const w = word.current!;
    const ls = Array.from(w.querySelectorAll<HTMLElement>(".kern__l"));
    const wr = w.getBoundingClientRect();
    // size the word so it spans exactly N grid columns (9 desktop / 10 tablet / 6 mobile)
    const vw = window.innerWidth;
    const cols = vw < 768 ? 6 : 12, span = vw < 768 ? 6 : vw < 992 ? 10 : 9;
    const natural = ls[ls.length - 1].offsetLeft + ls[ls.length - 1].offsetWidth - ls[0].offsetLeft;
    const target = (wr.width / cols) * span;
    const f = parseFloat(getComputedStyle(w).fontSize);
    if (natural > 0 && Math.abs(natural - target) > 0.5) ref.current!.style.setProperty("--kern", `${((f * target) / natural).toFixed(2)}px`);
    const col = wr.width / 12;
    spread.current = ls.map((l, i) => SPREAD_COLS[i] * col - l.offsetLeft);
    render();
  }, [render]);

  useEffect(() => {
    layout();
    const ro = new ResizeObserver(() => layout());
    ro.observe(word.current!);
    if (reducedMotion()) { assemble.current = 1; ref.current?.classList.add("is-ready"); render(); return () => ro.disconnect(); }
    const st = ScrollTrigger.create({
      trigger: word.current,
      start: "top 88%",
      end: "top 41%",
      scrub: 0.4,
      onUpdate: (self) => {
        assemble.current = self.progress >= 0.999 ? 1 : smoothstep(self.progress);
        ref.current?.classList.toggle("is-ready", self.progress >= 0.999);
        render();
      },
    });
    return () => { st.kill(); ro.disconnect(); };
  }, [layout, render]);

  return (
    <section className="home-section home-details" data-dark ref={ref} aria-label="From idea to launch">
      <div className="home-grid home-details__top">
        <Label n="03">Idea to store</Label>
        <h2 className="home-statement home-details__a" data-reveal><span data-mascot-perch="after" data-mascot-msg="2">From first sketch to</span></h2>
      </div>
      <div className="kern">
        <p className="kern__word" ref={word} aria-label={WORD.join("")}>
          {WORD.map((ch, i) => <span key={i} className="kern__l" aria-hidden>{ch}</span>)}
        </p>
      </div>
      <div className="home-grid home-details__bottom">
        <div className="home-details__action">
          <ol className="home-details__steps">
            {STEPS.map((s) => (
              <li key={s.n}>
                <span className="home-label">{s.n}</span>
                <strong>{s.t}</strong>
                <span className="home-details__desc">{s.d}</span>
              </li>
            ))}
          </ol>
          <a className="home-label line-btn" href="#contact"><span>Start your app</span></a>
        </div>
        <p className="home-statement home-details__b" data-reveal>live on the App Store &amp; Google&nbsp;Play.</p>
      </div>
    </section>
  );
}
