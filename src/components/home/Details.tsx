"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { reducedMotion, spring, tokens } from "@/lib/motion";
import { Label, useReveals } from "@/components/ui/Reveal";

const WORD = "kerning".split("");
// per-letter advance corrections (em) so the assembled word matches the original Saans widths
const ADJ = [-0.0201, -0.0152, 0.0078, 0.002, -0.0084, 0.002, 0];
const SPREAD_COLS = [0, 2, 3, 5, 7, 8, 10]; // where each letter waits (grid columns, of 12) before the word assembles
const MIN = -110, MAX = 420;
const GUIDE_NAMES = ["Ascender", "x-height", "Baseline", "Descender"] as const;
const smoothstep = (x: number) => { const t = Math.min(1, Math.max(0, x)); return t * t * (3 - 2 * t); };
const fmt = (v: number) => (v > 0 ? `+${v}` : v < 0 ? `−${Math.abs(v)}` : "0");

export function Details() {
  const ref = useRef<HTMLElement>(null);
  const word = useRef<HTMLParagraphElement>(null);
  const user = useRef<number[]>(WORD.map(() => 0)); // user kerning, font units (1/1000 em)
  const shown = useRef<number[]>(WORD.map(() => 0)); // animated user offset, units
  const spread = useRef<number[]>(WORD.map(() => 0)); // px offset of the "waiting" layout
  const assemble = useRef(0); // 0 = spread on the grid, 1 = assembled word
  const ready = useRef(false);
  const [tags, setTags] = useState<{ x: number; v: number; o: number }[]>([]);
  const [guides, setGuides] = useState<number[]>([0.03, 0.26, 0.78, 0.97]);
  const [isReady, setIsReady] = useState(false);
  const [touching, setTouching] = useState(false);
  const [msg, setMsg] = useState("Your turn. Drag a letter.");
  const [system, setSystem] = useState(false);
  const [dirty, setDirty] = useState(false);
  useReveals(ref);

  const fs = () => parseFloat(getComputedStyle(word.current!).fontSize);

  /** Apply all transforms + recompute tags (positions/values/opacity). */
  const render = useCallback(() => {
    const w = word.current;
    if (!w) return;
    const f = fs();
    const ls = w.querySelectorAll<HTMLElement>(".kern__l");
    const p = assemble.current;
    ls.forEach((l, i) => gsap.set(l, { x: spread.current[i] * (1 - p) + (shown.current[i] / 1000) * f }));
    const base = w.getBoundingClientRect().left;
    const next: { x: number; v: number; o: number }[] = [];
    for (let i = 0; i < ls.length - 1; i++) {
      const a = ls[i].getBoundingClientRect(), b = ls[i + 1].getBoundingClientRect();
      const extraPx = (spread.current[i + 1] - spread.current[i]) * (1 - p) + ((shown.current[i + 1] - shown.current[i]) / 1000) * f;
      let v = -Math.round((extraPx / f) * 1000);
      if (!ready.current && i === 1) v = 0; // the original keeps "er" at 0 while the word assembles
      const o = ready.current ? (v !== 0 ? 1 : 0) : Math.min(1, 4 * (1 - p));
      next.push({ x: (a.right + b.left) / 2 - base, v, o });
    }
    setTags(next);
  }, []);

  /** Grid "waiting" positions + font guide lines (measured from the actual font). */
  const layout = useCallback(() => {
    const w = word.current!;
    const ls = Array.from(w.querySelectorAll<HTMLElement>(".kern__l"));
    const wr = w.getBoundingClientRect();
    // size the word so the assembled "kerning" spans exactly N grid columns (9 desktop / 10 tablet / 6 mobile)
    const vw = window.innerWidth;
    const cols = vw < 768 ? 6 : 12, span = vw < 768 ? 6 : vw < 992 ? 10 : 9;
    const natural = ls[ls.length - 1].offsetLeft + ls[ls.length - 1].offsetWidth - ls[0].offsetLeft;
    const target = (wr.width / cols) * span;
    if (natural > 0 && Math.abs(natural - target) > 0.5) {
      ref.current!.style.setProperty("--kern", `${((fs() * target) / natural).toFixed(2)}px`);
    }
    const col = wr.width / 12;
    // natural (untransformed) left of each letter
    const nat = ls.map((l) => l.offsetLeft);
    spread.current = nat.map((x, i) => SPREAD_COLS[i] * col - x);
    // guides: baseline from a 0×0 probe, other metrics from canvas
    const probe = w.querySelector<HTMLElement>(".kern__probe")!;
    const f = fs();
    const baseline = probe.offsetTop / f;
    const ctx = document.createElement("canvas").getContext("2d")!;
    ctx.font = `${getComputedStyle(w).fontWeight} ${f}px ${getComputedStyle(w).fontFamily}`;
    const m = (s: string) => ctx.measureText(s);
    const asc = m("k").actualBoundingBoxAscent / f, xh = m("x").actualBoundingBoxAscent / f, desc = m("g").actualBoundingBoxDescent / f;
    setGuides([baseline - asc, baseline - xh, baseline, baseline + desc]);
    render();
  }, [render]);

  // assembly, scrubbed by scroll; then "ready"
  useEffect(() => {
    layout();
    const ro = new ResizeObserver(() => layout());
    ro.observe(word.current!);
    if (reducedMotion()) { assemble.current = 1; ready.current = true; setIsReady(true); render(); return () => ro.disconnect(); }
    const st = ScrollTrigger.create({
      trigger: word.current,
      start: "top 88%",
      end: "top 41%",
      scrub: 0.4,
      onUpdate: (self) => {
        assemble.current = self.progress >= 0.999 ? 1 : smoothstep(self.progress);
        const r = self.progress >= 0.999;
        if (r !== ready.current) { ready.current = r; setIsReady(r); }
        render();
      },
    });
    return () => { st.kill(); ro.disconnect(); };
  }, [layout, render]);

  // user offsets spring to their target
  const springTo = useCallback((i: number) => {
    const sp = spring(tokens.press);
    const o = { v: shown.current[i] };
    gsap.to(o, { v: user.current[i], duration: sp.duration, ease: sp.ease, overwrite: true, onUpdate: () => { shown.current[i] = o.v; render(); } });
  }, [render]);

  const report = useCallback(() => {
    const moved = user.current.filter((v) => Math.abs(v) > 4).length;
    setDirty(moved > 0);
    if (moved === 0) setMsg("Every pair is where I left it.");
    else if (moved >= 5) setMsg("Now it looks like a ransom note.");
    else setMsg(`${moved} letter${moved > 1 ? "s" : ""} out of place. I can see ${moved > 1 ? "them" : "it"}.`);
  }, []);

  const move = (i: number, units: number, immediate = false) => {
    user.current[i] = Math.max(MIN, Math.min(MAX, units));
    if (immediate) { shown.current[i] = user.current[i]; render(); } else springTo(i);
  };

  const onDown = (i: number) => (e: React.PointerEvent<HTMLSpanElement>) => {
    if (!ready.current) return;
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    el.classList.add("is-grab");
    setTouching(true);
    const startX = e.clientX, start = user.current[i], f = fs();
    const mv = (ev: PointerEvent) => move(i, start + ((ev.clientX - startX) / f) * 1000, true);
    const up = () => {
      el.classList.remove("is-grab");
      el.removeEventListener("pointermove", mv);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      setTouching(false);
      report();
    };
    el.addEventListener("pointermove", mv);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
  };

  const onKey = (i: number) => (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    move(i, user.current[i] + (e.key === "ArrowRight" ? 1 : -1) * (e.shiftKey ? 50 : 10));
    report();
  };

  const flash = () => { setTouching(true); setTimeout(() => setTouching(false), 1200); };
  const mess = () => { WORD.forEach((_, i) => move(i, i === 0 ? 0 : Math.round(-90 + Math.random() * 260))); report(); flash(); };
  const reset = () => { WORD.forEach((_, i) => move(i, 0)); report(); flash(); };

  // "Show me the workings" – system view inspector
  useEffect(() => {
    const html = document.documentElement;
    html.classList.toggle("system-view", system);
    if (!system) return;
    const box = document.createElement("div");
    box.className = "sys-box";
    const tag = document.createElement("span");
    box.appendChild(tag);
    document.body.appendChild(box);
    const mv = (e: PointerEvent) => {
      const t = e.target as HTMLElement;
      if (!t || t === document.body || t.closest(".hover-tag")) { box.style.display = "none"; return; }
      const r = t.getBoundingClientRect();
      const cs = getComputedStyle(t);
      Object.assign(box.style, { display: "block", left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px" });
      tag.textContent = `${t.tagName.toLowerCase()} ${Math.round(r.width)}×${Math.round(r.height)} · pad ${cs.paddingTop} ${cs.paddingRight} ${cs.paddingBottom} ${cs.paddingLeft}`;
    };
    window.addEventListener("pointermove", mv);
    return () => { window.removeEventListener("pointermove", mv); box.remove(); html.classList.remove("system-view"); };
  }, [system]);

  return (
    <section className={`home-section home-details${isReady ? " is-ready" : ""}${touching ? " is-touching" : ""}`} data-dark ref={ref} aria-label="The boring part">
      <div className="home-grid home-details__top">
        <Label n="03">The boring part</Label>
        <h2 className="home-statement home-details__a" data-reveal><span data-mascot-perch="after" data-mascot-msg="2">I sweat the</span></h2>
      </div>
      <div className="kern">
        <div className="kern__guides" aria-hidden>
          {GUIDE_NAMES.map((g, i) => (
            <i key={g} className="kern__guide" style={{ top: `calc(${guides[i]} * var(--kern))`, ["--g" as string]: i }}>
              <span className="home-label">{g}</span>
            </i>
          ))}
        </div>
        <p className="kern__word" ref={word} aria-label="kerning">
          {WORD.map((ch, i) => (
            <span key={i} className="kern__l" style={{ letterSpacing: `calc(-.022em + ${ADJ[i]}em)` }} tabIndex={0} role="slider" aria-label={`Letter ${ch}`} aria-valuemin={MIN} aria-valuemax={MAX} aria-valuenow={0} onPointerDown={onDown(i)} onKeyDown={onKey(i)}>
              {ch}
            </span>
          ))}
          <span className="kern__probe" />
          {tags.map((t, i) => (
            <span key={i} className={`kern__tag${i % 2 ? " kern__tag--alt" : ""}`} style={{ left: t.x, opacity: t.o }} aria-hidden>
              {fmt(t.v)}
            </span>
          ))}
        </p>
      </div>
      <div className="home-grid home-details__bottom">
        <div className="home-details__action">
          <div className="home-details__say">
            <p className="home-label home-details__msg" aria-live="polite">{msg}</p>
            <p className="home-details__tools">
              <button onClick={mess}>Mess it up</button>
              {dirty && <button onClick={reset}>Put it back</button>}
            </p>
          </div>
          <button className={`home-label line-btn${system ? " is-on" : ""}`} onClick={() => setSystem((v) => !v)} aria-pressed={system}>
            <span>{system ? "Hide the workings" : "Show me the workings"}</span>
          </button>
        </div>
        <p className="home-statement home-details__b" data-reveal>so you don&apos;t have to.</p>
      </div>
    </section>
  );
}
