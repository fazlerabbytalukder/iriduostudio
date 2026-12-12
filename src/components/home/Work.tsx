"use client";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { reducedMotion, spring, tokens } from "@/lib/motion";
import { CARDS } from "@/lib/data";
import { Ph } from "@/components/ui/Ph";
import { Label, useReveals } from "@/components/ui/Reveal";

export function Work() {
  const ref = useRef<HTMLElement>(null);
  useReveals(ref);

  useEffect(() => {
    if (reducedMotion()) return;
    const cards = ref.current!.querySelectorAll<HTMLElement>(".home-card");
    const h = spring(tokens.hero);
    cards.forEach((card) => {
      const image = card.querySelector(".home-card__image");
      const img = card.querySelector(".home-card__image img");
      const texts = card.querySelectorAll(".home-card__name, .home-card__line");
      gsap.set(image, { clipPath: "inset(100% 0% 0% 0%)" });
      gsap.set(img, { scale: 1.08 });
      gsap.set(texts, { clipPath: "inset(0% 0% 100% 0%)", y: "0.5em" });
    });
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        const card = e.target;
        gsap.to(card.querySelector(".home-card__image"), { clipPath: "inset(0% 0% 0% 0%)", clearProps: "clipPath", ...h });
        gsap.to(card.querySelector(".home-card__image img"), { scale: 1, ...h, clearProps: "transform" });
        gsap.to(card.querySelectorAll(".home-card__name, .home-card__line"), { clipPath: "inset(-30% -5% -30% -5%)", y: 0, ...h, stagger: 0.05 });
      }),
      { rootMargin: "0px 0px -15% 0px" }
    );
    cards.forEach((c) => io.observe(c));
    return () => io.disconnect();
  }, []);

  return (
    <section className="home-section home-work" id="work" ref={ref} aria-labelledby="work-title">
      <div className="home-grid home-work__head">
        <span className="mascot-perch-wrap" data-mascot-perch="after" data-mascot-msg="2"><Label n="02">A few things I&apos;ve made</Label></span>
      </div>
      <div className="home-stack">
        {CARDS.map((c) => (
          <article className="home-card" key={c.file}>
            <div className="home-card__band">
              <h3 className="home-card__name">{c.project}</h3>
              <p className="home-card__line">{c.line}</p>
            </div>
            <p className="home-card__line home-card__line--below">{c.lineMobile ?? c.line}</p>
            <a className="home-card__image" href={c.href} data-hover-tag="View project" aria-label={`${c.project} case study`}>
              <Ph shot={c} sizes="(max-width:767px) 100vw, 100vw" />
            </a>
          </article>
        ))}
      </div>
      <a className="home-seeall" href="/work/" data-reveal>
        <span>See some of the stuff I&apos;ve made</span>
        <span className="home-seeall__arrow" aria-hidden>→</span>
      </a>
    </section>
  );
}
