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
const RATIO = 602 / 464; // mascot.svg height / width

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
    let ready = false, docked = true, hover = false, speaking = false;
    const say = (v: boolean) => { if (v !== speaking) { speaking = v; setTalk(v); } };
    sayRef.current = say;

    const off = onHeroGo(() => {
      ready = true;
      gsap.fromTo(el, { autoAlpha: 0, scale: 0.4 }, { autoAlpha: 1, scale: 1, duration: 0.9, ease: "back.out(2)", delay: 1.1, onComplete: () => say(true) });
    });

    const tick = () => {
      const vw = innerWidth, vh = innerHeight, sy = scrollY;
      const small = vw < 768;
      // Floating pose: right side of the viewport, bobbing up and down with scroll
      const fw = small ? 52 : 72;
      const fx = vw - fw - (small ? 14 : 28) + Math.sin(sy * 0.003) * (small ? 4 : 14);
      const fy = vh * (small ? 0.72 : 0.62) + Math.sin(sy * 0.0022) * vh * (small ? 0.06 : 0.14);
      let tx = fx, ty = fy, tw = fw;

      // Docked pose: the empty corner in the hero (desktop only)
      const dock = document.querySelector<HTMLElement>(".mascot-dock");
      const r = dock && dock.offsetParent ? dock.getBoundingClientRect() : null;
      let k = 1;
      if (r && r.height) {
        const dw = (r.height * 0.9) / RATIO;
        k = clamp(sy / (vh * 0.45), 0, 1);
        const e = k * k * (3 - 2 * k); // smoothstep
        tx = r.left + (r.width - dw) / 2 + (fx - r.left - (r.width - dw) / 2) * e;
        ty = r.top + r.height * 0.05 + (fy - r.top - r.height * 0.05) * e;
        tw = dw + (fw - dw) * e;
      }
      const nowDocked = k < 0.05;
      if (nowDocked !== docked) { docked = nowDocked; if (ready && !hover) say(docked); }

      // Scroll velocity → lean + quick hop
      const v = sy - lastY; lastY = sy;
      const lerp = calm ? 1 : 0.1;
      x += (tx - x) * lerp; y += (ty - y) * lerp; w += (tw - w) * (calm ? 1 : 0.15);
      rot += (clamp(v * 0.6, -18, 18) - rot) * 0.08;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      el.style.setProperty("--w", `${w}px`);
      el.style.setProperty("--rot", `${calm ? 0 : rot}deg`);

      // Floating: say something once scrolling has settled
      if (!docked && ready && !hover) {
        if (Math.abs(v) > 0.5) { idleT = 0; say(false); }
        else if (++idleT === 90) say(true);       // ~1.5s still → speak
        else if (idleT === 90 + 420) say(false);  // ~7s later → quiet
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
        <img src="/images/mascot.svg" alt="" draggable={false} />
      </button>
    </div>
  );
}
