"use client";
import { useEffect, useRef, useState } from "react";
import { Label, useReveals } from "@/components/ui/Reveal";
import { ScrollTrigger } from "@/lib/gsap";
import { reducedMotion } from "@/lib/motion";
import { BRAND } from "@/lib/brand";

const STEPS = [
  { title: "Sketch", text: "We start with your idea on paper and cut it down to what really matters.", screen: "/images/about/wireframe.svg" },
  { title: "Design", text: "You tap through real screens on your own phone before any code is written.", screen: "/images/work/duosy/duosy-splash.webp" },
  { title: "Build", text: "We write the app and test it on real devices, not just simulators.", screen: "/images/work/duosy/duosy-together.webp" },
  { title: "Launch", text: "We publish it on Google Play and the App Store, then keep it running.", screen: "/images/work/duosy/duosy-home.webp" },
];

export function Hello() {
  const ref = useRef<HTMLElement>(null);
  const steps = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);
  useReveals(ref);

  useEffect(() => {
    const sec = ref.current!, list = steps.current!;
    const setP = (p: number) => list.style.setProperty("--p", p.toFixed(4));
    if (reducedMotion()) { setP(1); return; }
    const mm = window.matchMedia("(min-width: 992px)");
    let sts: ScrollTrigger[] = [];
    const build = () => {
      sts.forEach((s) => s.kill());
      if (mm.matches) {
        // Desktop: pin the whole section as one screen; scrolling walks through the four steps.
        sts = [ScrollTrigger.create({
          trigger: sec, start: "center center", end: () => `+=${innerHeight * 1.6}`, pin: true, scrub: 0.4, invalidateOnRefresh: true,
          onUpdate: (s) => {
            const k = s.progress * STEPS.length, i = Math.min(STEPS.length - 1, Math.floor(k * 0.999));
            setP(s.progress); setActive(i);
            list.style.setProperty("--sp", Math.min(1, k - i).toFixed(3));
          },
        })];
      } else {
        const items = [...list.querySelectorAll<HTMLElement>(".about-step")];
        sts = items.map((el, i) => ScrollTrigger.create({ trigger: el, start: "top 62%", end: "bottom 62%", onToggle: (s) => s.isActive && setActive(i) }));
        sts.push(ScrollTrigger.create({ trigger: list, start: "top 62%", end: "bottom 62%", scrub: 0.4, onUpdate: (s) => setP(s.progress) }));
      }
      ScrollTrigger.refresh();
    };
    build();
    mm.addEventListener("change", build);
    return () => { mm.removeEventListener("change", build); sts.forEach((s) => s.kill()); };
  }, []);

  return (
    <section className="home-section home-hello about" id="hello" ref={ref} aria-label="About us">
      <div className="home-grid about-wrap">
        <div className="about-head">
          <Label n="01">About us</Label>
          <h2 className="home-statement about-statement" data-reveal>
            We make apps people actually keep on their home screen.
          </h2>
          <p className="about-intro" data-reveal>
            {BRAND} is a small app studio. We ship our own products, like Duosy and Duplix, and we build apps for businesses that want one done properly, from the first sketch to the store listing.
          </p>
        </div>

        <div className="about-right">
          <div className="about-sticky">
            <div className="about-stage" data-step={active}>
              <div className="about-phone" data-mascot-perch="tr" data-mascot-msg="1">
                <div className="about-phone__body">
                  {STEPS.map((s, i) => (
                    <img key={s.title} src={s.screen} alt={i === active ? `${s.title} stage of an app` : ""} className={i <= active ? "is-on" : ""} loading="lazy" />
                  ))}
                  <span className="about-scan" aria-hidden />
                </div>
              </div>
            </div>
            <div className="about-meter home-label" aria-hidden>
              <span className="about-meter__n">0{active + 1}</span>
              <span className="about-meter__bar"><i style={{ transform: `scaleX(${(active + 1) / STEPS.length})` }} /></span>
              <span>04 · {STEPS[active].title}</span>
            </div>
          </div>
        </div>

        <div className="about-side">
          <div className="about-side__head home-label" aria-hidden>
            <span>How we work</span>
            <span><b>0{active + 1}</b> / 04</span>
          </div>
        <ol className="about-steps" ref={steps}>
          <span className="about-track" aria-hidden />
          {STEPS.map((s, i) => (
            <li key={s.title} className={`about-step${i === active ? " is-on" : i < active ? " is-done" : ""}`}>
              <span className="about-step__node" aria-hidden />
              <span className="about-step__n mono">0{i + 1}</span>
              <h3 className="about-step__title">{s.title}</h3>
              <p className="about-step__text">{s.text}</p>
            </li>
          ))}
        </ol>
          <span key={active} className="about-ghost" aria-hidden>0{active + 1}</span>
        </div>
      </div>
    </section>
  );
}
