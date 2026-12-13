"use client";
import { useEffect, useId, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { reducedMotion } from "@/lib/motion";
import { Label, useReveals } from "@/components/ui/Reveal";

/** Edit freely: answers are written as typical studio terms; adjust to your real process and pricing. */
const FAQS = [
  { q: "How much does it cost to build an app?", a: "It depends on the screens, features and platforms you need. After a free discovery call we send a fixed quote broken down by milestone, so you know the full cost before any work starts." },
  { q: "How long does it take to launch?", a: "A focused first version (MVP) usually takes 8–12 weeks from kickoff to store release. Larger products ship in phases, so real users can try the app early while we keep building." },
  { q: "Do you build for both iOS and Android?", a: "Yes. We build native apps (Swift and Kotlin) when performance matters most, or one cross-platform codebase (Flutter or React Native) to reach both stores faster and on a smaller budget." },
  { q: "Will you publish the app to the App Store and Google Play?", a: "Yes. We prepare the store listing, screenshots and privacy details, handle the review process and release the app under your own developer accounts." },
  { q: "Who owns the code and the designs?", a: "You do. Once the project is paid for, all source code, design files and store accounts belong to you, and we can sign an NDA before we even see your idea." },
  { q: "What happens after launch?", a: "We stay on with monthly care plans: crash monitoring, OS updates, store compliance and new features based on real usage data and reviews." },
];

/** Custom illustration: a phone with a Q&A chat, floating question and answer cards. Parts with data-depth drift on scroll. */
function FaqArt() {
  return (
    <svg className="faq-art" viewBox="0 0 560 560" role="img" aria-label="Illustration: questions and answers in a chat on a phone">
      <defs>
        <linearGradient id="faq-blue" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#4081f9" /><stop offset="1" stopColor="#2a5fd6" /></linearGradient>
        <linearGradient id="faq-cyan" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#00d8fc" /><stop offset="1" stopColor="#4081f9" /></linearGradient>
        <filter id="faq-shadow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="18" stdDeviation="18" floodColor="#1c1917" floodOpacity=".22" /></filter>
        <filter id="faq-soft" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="8" stdDeviation="10" floodColor="#1c1917" floodOpacity=".14" /></filter>
      </defs>

      {/* backdrop */}
      <g data-depth="-0.3">
        <circle cx="290" cy="290" r="220" fill="#4081f9" opacity=".1" />
        <circle cx="290" cy="290" r="160" fill="none" stroke="#4081f9" strokeOpacity=".25" strokeDasharray="4 10" className="faq-art__orbit" />
      </g>

      {/* phone */}
      <g data-depth="0.15">
        <g transform="rotate(-6 290 300)" filter="url(#faq-shadow)">
          <rect x="190" y="110" width="200" height="390" rx="38" fill="#1c1917" />
          <rect x="200" y="120" width="180" height="370" rx="30" fill="#f5f5f4" />
          <rect x="258" y="132" width="64" height="16" rx="8" fill="#1c1917" />
          {/* header */}
          <circle cx="226" cy="178" r="13" fill="url(#faq-blue)" />
          <rect x="246" y="171" width="70" height="7" rx="3.5" fill="#1c1917" opacity=".8" />
          <rect x="246" y="183" width="44" height="6" rx="3" fill="#a6a09b" />
          {/* question bubble (user) */}
          <g className="faq-art__msg faq-art__msg--1">
            <rect x="214" y="214" width="124" height="44" rx="16" fill="#fff" stroke="#1c1917" strokeOpacity=".08" />
            <rect x="228" y="228" width="84" height="6" rx="3" fill="#1c1917" opacity=".7" />
            <rect x="228" y="240" width="56" height="6" rx="3" fill="#a6a09b" />
          </g>
          {/* answer bubble (studio) */}
          <g className="faq-art__msg faq-art__msg--2">
            <rect x="242" y="272" width="124" height="62" rx="16" fill="url(#faq-blue)" />
            <rect x="256" y="286" width="92" height="6" rx="3" fill="#fff" />
            <rect x="256" y="298" width="76" height="6" rx="3" fill="#fff" opacity=".75" />
            <rect x="256" y="310" width="48" height="6" rx="3" fill="#fff" opacity=".75" />
          </g>
          {/* second question */}
          <g className="faq-art__msg faq-art__msg--3">
            <rect x="214" y="348" width="104" height="36" rx="14" fill="#fff" stroke="#1c1917" strokeOpacity=".08" />
            <rect x="228" y="362" width="66" height="6" rx="3" fill="#1c1917" opacity=".7" />
          </g>
          {/* typing indicator */}
          <g className="faq-art__typing">
            <rect x="300" y="398" width="66" height="30" rx="15" fill="#e7ecfb" />
            <circle cx="318" cy="413" r="4" fill="#4081f9" />
            <circle cx="333" cy="413" r="4" fill="#4081f9" />
            <circle cx="348" cy="413" r="4" fill="#4081f9" />
          </g>
          {/* input */}
          <rect x="214" y="446" width="152" height="28" rx="14" fill="#fff" stroke="#1c1917" strokeOpacity=".1" />
          <circle cx="352" cy="460" r="9" fill="url(#faq-blue)" />
        </g>
      </g>

      {/* floating "?" card */}
      <g data-depth="0.6">
        <g className="faq-art__float faq-art__float--a" filter="url(#faq-soft)">
          <rect x="378" y="92" width="96" height="96" rx="28" fill="url(#faq-blue)" />
          <text x="426" y="162" textAnchor="middle" fontSize="64" fontWeight="700" fill="#fff" fontFamily="inherit">?</text>
        </g>
      </g>

      {/* floating answer card */}
      <g data-depth="0.45">
        <g className="faq-art__float faq-art__float--b" filter="url(#faq-soft)">
          <rect x="44" y="300" width="150" height="60" rx="20" fill="#fff" />
          <circle cx="74" cy="330" r="15" fill="#00f49f" />
          <path d="M67 330.5l5 5 9-10" fill="none" stroke="#1c1917" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="98" y="318" width="76" height="7" rx="3.5" fill="#1c1917" opacity=".75" />
          <rect x="98" y="332" width="52" height="6" rx="3" fill="#a6a09b" />
        </g>
      </g>

      {/* small chips & sparkles */}
      <g data-depth="0.8">
        <g className="faq-art__float faq-art__float--c" filter="url(#faq-soft)">
          <rect x="70" y="140" width="72" height="44" rx="16" fill="url(#faq-cyan)" />
          <circle cx="92" cy="162" r="4" fill="#fff" />
          <circle cx="106" cy="162" r="4" fill="#fff" />
          <circle cx="120" cy="162" r="4" fill="#fff" />
        </g>
        <path className="faq-art__spark" d="M470 330l6 16 16 6-16 6-6 16-6-16-16-6 16-6z" fill="#00d8fc" />
        <path className="faq-art__spark faq-art__spark--2" d="M150 452l4 10 10 4-10 4-4 10-4-10-10-4 10-4z" fill="#4081f9" />
        <circle cx="440" cy="440" r="8" fill="#00f49f" className="faq-art__spark faq-art__spark--3" />
      </g>
    </svg>
  );
}

export function Faq() {
  const ref = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<Set<number>>(() => new Set());
  const uid = useId();
  useReveals(ref);

  const toggle = (i: number) => setOpen((prev) => { const n = new Set(prev); if (n.has(i)) n.delete(i); else n.add(i); return n; });


  useEffect(() => {
    if (reducedMotion()) return;
    const ctx = gsap.context(() => {
      // cards rise in with a stagger as the grid enters
      gsap.from(".faq-card", { y: 28, opacity: 0, duration: 0.9, ease: "expo.out", stagger: 0.06, clearProps: "transform,opacity", scrollTrigger: { trigger: ".faq-bento", start: "top 85%", once: true } });
      // illustration layers drift at different depths while scrolling
      gsap.utils.toArray<SVGGElement>(".faq-art [data-depth]").forEach((el) => {
        const d = parseFloat(el.dataset.depth || "0");
        gsap.fromTo(el, { y: 50 * d }, { y: -50 * d, ease: "none", scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: 0.6 } });
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section className="home-section home-faq" id="faq" data-solid ref={ref} aria-labelledby={`${uid}-title`}>
      <div className="home-grid home-faq__top">
        <Label n="03">FAQ</Label>
        <h2 className="home-statement home-faq__title" id={`${uid}-title`} data-reveal>Questions, answered.</h2>
        <p className="home-faq__lead" data-reveal>Everything founders usually ask before we start. Tap a card to flip it.</p>
      </div>

      <div className="home-grid">
        <div className="faq-bento">
          <article className="faq-card faq-card--art">
            <div className="faq-card__art"><FaqArt /></div>
            <div className="faq-card__cta">
              <p>Still wondering about something?</p>
              <a className="home-label line-btn" href="#contact"><span>Ask us anything</span></a>
            </div>
          </article>

          {FAQS.map((f, i) => {
            const isOpen = open.has(i);
            return (
              <article className={`faq-card faq-card--q${isOpen ? " is-open" : ""}`} key={f.q}>
                <button className="faq-card__btn" id={`${uid}-q${i}`} aria-expanded={isOpen} aria-controls={`${uid}-a${i}`} onClick={() => toggle(i)}>
                  <span className="faq-card__head">
                    <span className="home-label faq-card__n">{String(i + 1).padStart(2, "0")}</span>
                    <span className="faq-card__icon" aria-hidden />
                  </span>
                  <span className="faq-card__q">{f.q}</span>
                </button>
                <div className="faq-card__a" id={`${uid}-a${i}`} role="region" aria-labelledby={`${uid}-q${i}`} aria-hidden={!isOpen}>
                  <p>{f.a}</p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
