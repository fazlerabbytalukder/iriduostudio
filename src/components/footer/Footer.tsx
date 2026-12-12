"use client";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { getLenis, reducedMotion } from "@/lib/motion";
import { FallingBadges } from "./FallingBadges";
import { BRAND, EMAIL, YEAR } from "@/lib/brand";

const LINKS = [
  { label: EMAIL, href: `mailto:${EMAIL}`, cls: "footer__mail" },
  { label: "Instagram", href: "https://www.instagram.com/" },
  { label: "LinkedIn", href: "https://www.linkedin.com/" },
  { label: "Behance", href: "https://www.behance.net/" },
  { label: "Dribbble", href: "https://dribbble.com/" },
];

export function Footer() {
  const root = useRef<HTMLElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const dim = useRef<HTMLDivElement>(null);
  const big = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion()) { gsap.set(dim.current, { opacity: 0 }); return; }
    const st = { trigger: root.current, start: "clamp(top bottom)", end: "clamp(top top)", scrub: true };
    const a = gsap.from(inner.current, { yPercent: -25, ease: "none", scrollTrigger: st });
    const b = gsap.fromTo(dim.current, { opacity: 1 }, { opacity: 0, ease: "none", scrollTrigger: { ...st } });
    return () => { a.scrollTrigger?.kill(); a.kill(); b.scrollTrigger?.kill(); b.kill(); };
  }, []);

  const toTop = (e: React.MouseEvent) => {
    e.preventDefault();
    const l = getLenis();
    if (l) l.scrollTo(0, { duration: 0.62 * 2, easing: (t: number) => 1 - Math.pow(1 - t, 4) });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="footer" id="contact" ref={root}>
      <div className="animated-footer" ref={inner}>
        <div className="footer__top">
          <div className="footer__talk-wrap">
            <a className="footer__talk" href={`mailto:${EMAIL}`} data-mascot-perch="tr" data-mascot-msg="0">
              <span className="footer__talk-text">Let&apos;s talk</span> <span className="footer__talk-arrow" aria-hidden>→</span>
              <span className="footer__talk-ul" aria-hidden>
                <img src="/images/underlines/underline-02.svg" alt="" />
              </span>
            </a>
          </div>
          {LINKS.map((l) => (
            <a key={l.label} className={`footer__link ul-link ${l.cls ?? ""}`} href={l.href} {...(l.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}>
              {l.label}
            </a>
          ))}
        </div>
        <div className="footer__big" ref={big}>
          <span className="footer__line">Say hi.</span>
          <span className="footer__line">Bring the idea.</span>
          <span className="footer__line">I&apos;ll bring the pencil.</span>
        </div>
        <FallingBadges obstacles={big} />
        <div className="footer__base">
          <span className="footer__copy">
            © {YEAR} {BRAND}. All rights reserved.
          </span>
          <a className="footer__totop" href="#top" onClick={toTop}>
            Back to top
            <span className="footer__totop-icon" aria-hidden>
              <svg viewBox="0 0 12 12"><path d="M6 10V2M2.5 5.5 6 2l3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </span>
          </a>
        </div>
      </div>
      <div className="footer__dim" ref={dim} aria-hidden />
    </footer>
  );
}
