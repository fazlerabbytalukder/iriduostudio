"use client";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { onHeroGo, reducedMotion, spring, tokens } from "@/lib/motion";
import { SLOTS } from "@/lib/data";
import { Ph } from "@/components/ui/Ph";

// `adj`: per-word letter-spacing correction (em) so each word matches the original Saans width.
function Word({ children, adj = 0 }: { children: React.ReactNode; adj?: number }) {
  return (
    <span className="home-word">
      <span className="js-hide" style={adj ? { letterSpacing: `calc(-.043em + ${adj}em)` } : undefined}>{children}</span>
    </span>
  );
}

// Decode effect: characters resolve left-to-right out of random glyphs.
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+/<>_";
function decode(node: HTMLElement | null, duration = 900) {
  if (!node) return;
  const final = node.textContent ?? "";
  const t0 = performance.now();
  node.classList.add("is-decoding");
  const tick = (now: number) => {
    const p = Math.min(1, (now - t0) / duration);
    const done = Math.floor(p * final.length);
    let out = "";
    for (let i = 0; i < final.length; i++) {
      const c = final[i];
      out += i < done || c === " " ? c : GLYPHS[(Math.random() * GLYPHS.length) | 0];
    }
    node.textContent = out;
    if (p < 1) requestAnimationFrame(tick);
    else { node.textContent = final; node.classList.remove("is-decoding"); }
  };
  requestAnimationFrame(tick);
}

let heroStarted = false;
function Slot({ i }: { i: number }) {
  const s = SLOTS[i];
  return (
    <a className={`home-slot${heroStarted ? "" : " js-hide"}`} href={s.layers[0].href} data-hover-tag={s.key === "custom" ? "Start your app" : `View ${s.layers[0].project}`} data-slot={i} aria-label={`${s.layers[0].project} case study`}>
      {s.layers.map((l, j) => (
        <Ph key={l.file} shot={l} sizes="(max-width:767px) 33vw, 16vw" eager={j === 0} style={{ zIndex: j === 0 ? 1 : 0 }} />
      ))}
    </a>
  );
}


export function Hero() {
  const root = useRef<HTMLElement>(null);


  // Entrance
  useEffect(() => {
    const el = root.current!;
    const words = el.querySelectorAll(".home-word > span");
    const slots = el.querySelectorAll(".home-slot");
    const ul = el.querySelector(".home-mark__ul img");
    const cue = el.querySelector(".home-hero__cue");
    const cueLine = el.querySelector(".home-hero__cue-line");
    heroStarted = true;
    el.querySelectorAll(".js-hide").forEach((n) => n.classList.remove("js-hide"));
    const head = el.querySelector<HTMLElement>(".home-hero__lead-head");
    if (reducedMotion()) { gsap.set(ul, { clipPath: "inset(0 0% 0 0)" }); return; }
    const r = spring(tokens.reveal), s = spring(tokens.smooth);
    gsap.set(words, { yPercent: 108 });
    gsap.set(slots, { clipPath: "inset(0% 100% 0% 0%)" });
    gsap.set(cue, { opacity: 0, y: "1em" });
    gsap.set(cueLine, { scaleY: 0 });
    return onHeroGo(() => {
      gsap.timeline({ delay: 0.08 })
        .to(words, { yPercent: 0, stagger: 0.035, ...r }, 0)
        .to(slots, { clipPath: "inset(0% 0% 0% 0%)", stagger: 0.06, ...r }, 0.15)
        .to(ul, { clipPath: "inset(0 0% 0 0)", duration: 1.1, ease: "osmo" }, 0.42)
        .to(cue, { opacity: 1, y: 0, ...s }, 0.5)
        .to(cueLine, { scaleY: 1, ...r }, 0.7)
        .add(() => decode(head), 0.55)
        .add(() => el.classList.add("is-live"), 1.5);
    });
  }, []);

  // Pointer FX (desktop only): slots tilt in 3D with a glare
  useEffect(() => {
    if (reducedMotion() || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const el = root.current!;

    const offs = [...el.querySelectorAll<HTMLElement>(".home-slot")].map((slot) => {
      gsap.set(slot, { transformPerspective: 700 });
      const rx = gsap.quickTo(slot, "rotationX", { duration: 0.6, ease: "power3.out" });
      const ry = gsap.quickTo(slot, "rotationY", { duration: 0.6, ease: "power3.out" });
      const onMove = (e: PointerEvent) => {
        const b = slot.getBoundingClientRect();
        const x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
        ry((x - 0.5) * 16); rx((0.5 - y) * 16);
        slot.style.setProperty("--gx", `${x * 100}%`); slot.style.setProperty("--gy", `${y * 100}%`);
      };
      const onLeave = () => { rx(0); ry(0); };
      slot.addEventListener("pointermove", onMove);
      slot.addEventListener("pointerleave", onLeave);
      return () => { slot.removeEventListener("pointermove", onMove); slot.removeEventListener("pointerleave", onLeave); };
    });
    return () => offs.forEach((off) => off());
  }, []);

  // Slideshow: every 1100ms advance one slot, round-robin
  useEffect(() => {
    if (reducedMotion()) return;
    const el = root.current!;
    const idx = SLOTS.map(() => 0);
    let turn = 0, visible = true, paused = false;
    const s = spring(tokens.smooth);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0 });
    io.observe(el);
    const over = (e: Event) => { paused = !!(e.target as Element).closest?.(".home-slot"); };
    el.addEventListener("pointerover", over);
    el.addEventListener("focusin", over);
    el.addEventListener("pointerleave", () => (paused = false));
    const id = setInterval(() => {
      if (!visible || paused || document.hidden) return;
      const si = turn % SLOTS.length;
      turn++;
      const slot = el.querySelector<HTMLAnchorElement>(`.home-slot[data-slot="${si}"]`);
      if (!slot) return;
      const layers = slot.querySelectorAll<HTMLElement>(".home-ph");
      const cur = idx[si], next = (cur + 1) % layers.length;
      idx[si] = next;
      layers.forEach((l, j) => { l.style.zIndex = j === next ? "2" : j === cur ? "1" : "0"; });
      gsap.fromTo(layers[next], { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ...s });
      const shot = SLOTS[si].layers[next];
      slot.href = shot.href;
      slot.setAttribute("aria-label", `${shot.project} case study`);
    }, 1100);
    return () => { clearInterval(id); io.disconnect(); el.removeEventListener("pointerover", over); el.removeEventListener("focusin", over); };
  }, []);

  return (
    <section className="home-section home-hero" ref={root} aria-label="Intro">
      <div className="home-grid">
        <h1 className="home-hero__title" aria-label="Ideas. Built. Launched.">
          <span className="home-hero__line home-hero__line--1">
            <Word>Ideas.</Word>
            <Slot i={0} />
            <span className="mascot-dock" data-mascot-perch="fit" data-mascot-msg="0" aria-hidden />
          </span>
          <span className="home-hero__line home-hero__line--2 home-hero__line--indent">
            <Slot i={1} />
            <Word>Built.</Word>
          </span>
          <span className="home-hero__line home-hero__line--3">
            <span className="home-mark">
              <Word>Launched.</Word>
              <span className="home-mark__ul" aria-hidden>
                <img src="/images/underlines/underline-03.svg" alt="" />
              </span>
            </span>
            <Slot i={2} />
          </span>
        </h1>
      </div>
      <div className="home-grid home-hero__sub">
        <div className="home-hero__cue mono" style={{ fontSize: "max(10px, var(--home-label))", letterSpacing: ".04em" }}>
          <span className="home-hero__cue-line" />
          <span>Scroll.</span>
        </div>
        <p className="home-hero__lead">
          <span className="home-hero__lead-head">We build apps that turn ideas into reality.</span>{" "}
          From our own products on Google Play and the App Store to custom mobile applications for businesses, we design, develop, and launch digital experiences that matter.
        </p>
      </div>
    </section>
  );
}
