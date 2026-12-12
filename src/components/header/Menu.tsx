"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { getLenis, spring, tokens } from "@/lib/motion";
import { BRAND, EMAIL, YEAR } from "@/lib/brand";

const ITEMS = [
  { label: "Home", href: "/", ul: "10" },
  { label: "Work", href: "/#work", ul: "02" },
  { label: "About", href: "/#hello", ul: "07" },
  { label: "Contact", href: "/#contact", ul: "01" },
];
const SOCIALS = [
  { label: "Instagram", href: "https://www.instagram.com/" },
  { label: "LinkedIn", href: "https://www.linkedin.com/" },
  { label: "Behance", href: "https://www.behance.net/" },
  { label: "Dribbble", href: "https://dribbble.com/" },
];

export function Menu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const first = useRef(true);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const el = root.current!;
    const cols = el.querySelectorAll<HTMLElement>(".menu__cols > i");
    const rows = el.querySelectorAll<HTMLElement>(".menu__row");
    const words = el.querySelectorAll<HTMLElement>(".menu__word");
    const meta = el.querySelectorAll<HTMLElement>(".menu__meta > *");
    const band = el.querySelector<HTMLElement>(".menu__band");
    if (first.current) {
      first.current = false;
      gsap.set(words, { yPercent: 100 });
      gsap.set(meta, { opacity: 0, y: "1em" });
      gsap.set(band, { opacity: 0 });
      return;
    }
    const s = spring(tokens.smooth);
    const lenis = getLenis();
    if (open) {
      lenis?.stop();
      el.classList.add("is-open");
      document.documentElement.classList.add("menu-is-open");
      const tl = gsap.timeline();
      tl.set(band, { opacity: 1 })
        .to(cols, { scaleY: 1, stagger: 0.016, ...s }, 0)
        .to(rows, { "--rule-k": 1, stagger: 0.06, ...s }, 0.18)
        .to(words, { yPercent: 0, stagger: 0.05, ...spring({ duration: 0.55, bounce: 0.14 }) }, 0.22)
        .to(meta, { opacity: 1, y: 0, stagger: 0.04, ...s }, 0.3);
      const onKey = (e: KeyboardEvent) => e.key === "Escape" && closeRef.current();
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    } else {
      lenis?.start();
      document.documentElement.classList.remove("menu-is-open");
      const tl = gsap.timeline({ onComplete: () => el.classList.remove("is-open") });
      tl.to([...words], { yPercent: 100, duration: 0.2, ease: "power2.in" }, 0)
        .to(meta, { opacity: 0, duration: 0.2, ease: "power2.in" }, 0)
        .to(rows, { "--rule-k": 0, duration: 0.2, ease: "power2.in" }, 0)
        .to([...cols].reverse(), { scaleY: 0, stagger: 0.022, ...s }, 0.12)
        .set(band, { opacity: 0 });
    }
  }, [open]);

  return (
    <div className="menu" id="site-menu" ref={root} aria-hidden={!open}>
      <div className="menu__band" />
      <div className="menu__cols">{Array.from({ length: 14 }, (_, i) => <i key={i} />)}</div>
      <div className="menu__inner home-grid">
        <div className="menu__meta">
          <div className="menu__facts">
          <div>
            <div className="menu__meta-label">Write to</div>
            <a className="ul-link" href={`mailto:${EMAIL}`}>{EMAIL}</a>
          </div>
          <div>
            <div className="menu__meta-label">Socials</div>
            <div className="menu__socials">
              {SOCIALS.map((s) => (
                <a key={s.label} className="ul-link" href={s.href} target="_blank" rel="noreferrer">{s.label}</a>
              ))}
            </div>
          </div>
          </div>
          <div className="menu__copy">© {YEAR} {BRAND}. All rights reserved.</div>
        </div>
        <ul className="menu__list">
          {ITEMS.map((it) => (
            <li className="menu__row" key={it.label}>
              <Link href={it.href} className="menu__link" onClick={onClose} tabIndex={open ? 0 : -1}>
                <span className="menu__word">
                  {it.label}
                  <span className="menu__ul" aria-hidden>
                    <img src={`/images/underlines/underline-${it.ul}.svg`} alt="" />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
