"use client";
import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { getLenis, onHeroGo, reducedMotion } from "@/lib/motion";
import { PLAY_STORE } from "@/lib/brand";

type Msg = { text: string; cta: string; href: string; external?: boolean };
const MSGS: Msg[] = [
  { text: "Hi there! Got an app idea?", cta: "Let’s build it together", href: "#contact" },
  { text: "Our apps are live on Google Play!", cta: "Download our apps", href: PLAY_STORE, external: true },
  { text: "Psst… we build any app you can imagine.", cta: "Start your app", href: "#contact" },
];

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const RATIO = 379 / 440; // mascot-robot.svg height / width

/**
 * Floating mascot. Sits in the hero's empty top-right corner, then lifts off and
 * drifts along the page as you scroll, tilting with scroll speed. Click or hover for a tip.
 */
export function Mascot() {
  const root = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLButtonElement>(null);
  const [msg, setMsg] = useState(0);
  const [talk, setTalk] = useState(false);
  const [gone, setGone] = useState(false);
  const sayRef = useRef<(v: boolean) => void>(setTalk);

  // Cycle the tips while the bubble is showing
  useEffect(() => {
    if (!talk) return;
    const id = setInterval(() => setMsg((m) => (m + 1) % MSGS.length), 4500);
    return () => clearInterval(id);
  }, [talk]);

  useEffect(() => {
    const el = root.current!;
    const calm = reducedMotion();
    let x = innerWidth, y = innerHeight, w = 90, rot = 0, lastY = scrollY, idleT = 0;
    let ready = false, docked = false, hover = false, speaking = false;
    const say = (v: boolean) => { if (v !== speaking) { speaking = v; setTalk(v); } };
    sayRef.current = say;

    const off = onHeroGo(() => {
      ready = true;
      gsap.fromTo(el, { autoAlpha: 0, scale: 0.4 }, { autoAlpha: 1, scale: 1, duration: 0.9, ease: "back.out(2)", delay: 1.1, onComplete: () => say(true) });
    });

    // Perches: elements tagged [data-mascot-perch] that the mascot flies to and sits on.
    //   fit = fill the element (hero corner) · tr = sit on its top-right corner · after = stand right after it
    let perches: HTMLElement[] = [], perchT = 0, perchId: HTMLElement | null = null;
    const place = (p: HTMLElement, r: DOMRect, fw: number) => {
      const mode = p.dataset.mascotPerch;
      if (mode === "fit") { const dw = (r.height * 0.9) / RATIO; return { x: r.left + (r.width - dw) / 2, y: r.top + r.height * 0.05, w: dw }; }
      if (mode === "after") return { x: r.right + fw * 0.35, y: r.top + r.height / 2 - fw * RATIO * 0.6, w: fw };
      return { x: r.right - fw * 0.75, y: r.top - fw * RATIO * 0.72, w: fw }; // tr
    };

    const tick = () => {
      const vw = innerWidth, vh = innerHeight, sy = scrollY;
      const small = vw < 768;
      const fw = small ? 84 : 140; // travelling size (hero corner uses its own, larger fit)
      if (--perchT <= 0) { perches = [...document.querySelectorAll<HTMLElement>("[data-mascot-perch]")]; perchT = 60; }

      // nearest perch whose centre is comfortably on screen
      let best: HTMLElement | null = null, bestD = Infinity, bestR: DOMRect | null = null;
      for (const p of perches) {
        if (!p.offsetParent && getComputedStyle(p).position !== "fixed") continue;
        const r = p.getBoundingClientRect();
        const cy = r.top + r.height / 2;
        if (!r.width || cy < vh * 0.14 || cy > vh * 0.8) continue;
        const d = Math.abs(cy - vh * 0.45);
        if (d < bestD) { bestD = d; best = p; bestR = r; }
      }

      let tx: number, ty: number, tw: number;
      if (best && bestR) {
        const t = place(best, bestR, fw);
        tx = clamp(t.x, 8, vw - t.w - 8); ty = clamp(t.y, 70, vh - t.w * RATIO - 8); tw = t.w;
      } else {
        // wander: drift from side to side across the page as you scroll
        const side = (Math.sin(sy * 0.0011 - 1.2) + 1) / 2;
        tx = 16 + side * (vw - fw - 32);
        ty = vh * (small ? 0.7 : 0.6) + Math.sin(sy * 0.0023) * vh * (small ? 0.05 : 0.12);
        tw = fw;
      }

      if (best !== perchId) {
        perchId = best;
        if (ready && !hover) {
          if (best) { const m = Number(best.dataset.mascotMsg); if (!Number.isNaN(m)) setMsg(m); say(true); idleT = 0; }
          else say(false);
        }
      }
      docked = !!best;

      // move: springy follow, lean into the direction of travel and the scroll
      const v = sy - lastY; lastY = sy;
      const lerp = calm ? 1 : 0.085;
      const dx = (tx - x) * lerp;
      x += dx; y += (ty - y) * lerp; w += (tw - w) * (calm ? 1 : 0.12);
      rot += (clamp(dx * 1.6 + v * 0.4, -22, 22) - rot) * 0.1;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      el.style.setProperty("--w", `${w}px`);
      el.style.setProperty("--rot", `${calm ? 0 : rot}deg`);
      el.classList.toggle("is-left", x + w / 2 < vw * 0.45);
      el.classList.toggle("is-flying", Math.abs(dx) > 2.5);

      // wandering: say something once scrolling has settled
      if (!docked && ready && !hover) {
        if (Math.abs(v) > 0.5) { idleT = 0; say(false); }
        else if (++idleT === 90) say(true);
        else if (idleT === 90 + 420) say(false);
      }
    };
    gsap.ticker.add(tick);

    const enter = () => { hover = true; say(true); };
    const leave = () => { hover = false; idleT = 0; };
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    return () => { off(); gsap.ticker.remove(tick); el.removeEventListener("pointerenter", enter); el.removeEventListener("pointerleave", leave); };
  }, []);

  const boop = () => {
    sayRef.current(true);
    setMsg((m) => (m + 1) % MSGS.length);
    if (!reducedMotion() && body.current) gsap.fromTo(body.current, { scaleX: 1.15, scaleY: 0.85 }, { scaleX: 1, scaleY: 1, duration: 0.8, ease: "elastic.out(1.2, 0.35)" });
  };

  const go = (e: React.MouseEvent, m: Msg) => {
    if (m.external) return;
    const t = document.querySelector<HTMLElement>(m.href);
    if (!t) return;
    e.preventDefault();
    const l = getLenis();
    if (l) l.scrollTo(t, { duration: 1.4 }); else t.scrollIntoView({ behavior: "smooth" });
  };

  if (gone) return null;
  const m = MSGS[msg];
  return (
    <div className="mascot" ref={root}>
      <div className={`mascot__bubble${talk ? " is-on" : ""}`} role="status" aria-live="polite">
        <button className="mascot__x" aria-label="Hide mascot" onClick={() => setGone(true)}>×</button>
        <p key={msg} className="mascot__text">{m.text}</p>
        <a className="mascot__cta" href={m.href} onClick={(e) => go(e, m)} {...(m.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {m.cta}
          <svg viewBox="0 0 12 12" aria-hidden><path d="M3 9 9 3M4 3h5v5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </a>
      </div>
      <button ref={body} className="mascot__body" onClick={boop} aria-label="Say hi to the mascot">
        <img src="/images/mascot-robot.svg" alt="" draggable={false} />
      </button>
    </div>
  );
}
