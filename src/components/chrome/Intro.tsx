"use client";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { fireHeroGo, getLenis, spring } from "@/lib/motion";

const COLS = 14;

/** First-visit intro: primary-colour columns, the studio logo bounces across and lifts each column as it passes. */
export function Intro() {
  const root = useRef<HTMLDivElement>(null);
  const ball = useRef<HTMLDivElement>(null);
  const shadow = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    if (!html.hasAttribute("data-intro")) { fireHeroGo(); return; }
    const el = root.current!;
    const cols = Array.from(el.querySelectorAll<HTMLElement>("i")).filter((c) => c.offsetParent !== null || getComputedStyle(c).display !== "none");
    const lift = spring({ duration: 0.62, bounce: 0 });
    const squash = spring({ duration: 0.34, bounce: 0.32 });
    const lifted = new Set<number>();
    let raf = 0, done = false, last = 0;

    const vw = innerWidth, vh = innerHeight;
    const size = ball.current!.offsetWidth;
    const floor = vh * 0.8 - size;
    const g = 4400 * (vh / 1080);
    const bounciness = 0.5 + Math.random() * 0.16;
    let x = -size, y = -size * 1.2, vy = 0, bounces = 0;
    const vx = (vw + size * 2) / 2.35;
    const inner = ball.current!.firstElementChild as HTMLElement;
    const img = inner.firstElementChild as HTMLElement;

    const liftCol = (i: number, delay = 0) => {
      if (lifted.has(i)) return;
      lifted.add(i);
      gsap.to(cols[i], { yPercent: -100, ...lift, delay });
      if (lifted.size === 1) fireHeroGo();
    };

    const finish = () => {
      if (done) return;
      done = true;
      cancelAnimationFrame(raf);
      try { sessionStorage.setItem("mz-intro", "1"); } catch {}
      getLenis()?.start();
      setTimeout(() => { html.removeAttribute("data-intro"); }, 700);
      remove();
    };

    const skip = () => {
      if (done) return;
      let n = 0;
      cols.forEach((_, i) => { if (!lifted.has(i)) liftCol(i, n++ * 0.022); });
      gsap.to([ball.current, shadow.current], { opacity: 0, duration: 0.25 });
      finish();
    };

    const step = (t: number) => {
      const dt = Math.min(0.033, last ? (t - last) / 1000 : 0.016);
      last = t;
      vy += g * dt;
      y += vy * dt;
      x += vx * dt;
      if (y >= floor && vy > 0) {
        y = floor;
        vy = -vy * bounciness;
        bounces++;
        if (bounces >= 4 && Math.abs(vy) < 320) vy = -320; // keep a small hop until it leaves
        gsap.fromTo(inner, { scaleY: 0.78, scaleX: 1.18 }, { scaleY: 1, scaleX: 1, ...squash, overwrite: true });
      }
      const cx = x + size / 2;
      cols.forEach((c, i) => {
        const r = c.getBoundingClientRect();
        if (cx >= r.left + r.width / 2) liftCol(i);
      });
      ball.current!.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      img.style.transform = `rotate(${Math.sin(x / (size * 0.9)) * 14}deg)`; // gentle wobble keeps the logo upright
      const h = 1 - Math.min(1, (floor - y) / (vh * 0.6));
      shadow.current!.style.transform = `translate3d(${x}px, ${floor + size * 0.92}px, 0) scale(${0.5 + h * 0.6})`;
      shadow.current!.style.opacity = String(0.25 + h * 0.75);
      if (x > vw + size) { finish(); return; }
      raf = requestAnimationFrame(step);
    };

    const opts = { once: true, passive: true } as const;
    window.addEventListener("pointerdown", skip, opts);
    window.addEventListener("keydown", skip, opts);
    window.addEventListener("wheel", skip, opts);
    window.addEventListener("touchmove", skip, opts);
    const remove = () => {
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
      window.removeEventListener("wheel", skip);
      window.removeEventListener("touchmove", skip);
    };
    const start = setTimeout(() => { raf = requestAnimationFrame(step); }, 250);
    return () => { clearTimeout(start); cancelAnimationFrame(raf); remove(); };
  }, []);

  return (
    <div className="intro" ref={root} aria-hidden>
      {Array.from({ length: COLS }, (_, i) => <i key={i} />)}
      <div className="intro__shadow" ref={shadow} />
      <div className="intro__ball" ref={ball}>
        <div style={{ width: "100%", height: "100%" }}>
          <img src="/images/logo.png" alt="" />
        </div>
      </div>
    </div>
  );
}
