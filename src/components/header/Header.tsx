"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu } from "./Menu";
import { BRAND } from "@/lib/brand";

const NAV = [
  { label: "Work", href: "#work" },
  { label: "About", href: "#hello" },
  { label: "Contact", href: "#contact" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ hidden: boolean; onDark: boolean }>).detail;
      setHidden(d.hidden);
      setDark(d.onDark);
    };
    window.addEventListener("mz:scroll", on);
    return () => window.removeEventListener("mz:scroll", on);
  }, []);

  /** Smooth-scroll to a section via Lenis (falls back to native). */
  const go = (e: React.MouseEvent, href: string) => {
    const el = document.querySelector<HTMLElement>(href);
    if (!el) return;
    e.preventDefault();
    setOpen(false);
    const lenis = (window as unknown as { lenis?: { scrollTo: (t: HTMLElement, o?: object) => void } }).lenis;
    if (lenis) lenis.scrollTo(el, { duration: 1.4 });
    else el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <header className={`hdr${hidden && !open ? " is-hidden" : ""}${dark ? " is-dark" : ""}${open ? " menu-open" : ""}`}>
        <div className="hdr__bar">
          <Link href="/" className="hdr__logo" aria-label={`${BRAND} home`} onClick={() => setOpen(false)}>
            <img src="/images/logo.png" alt="" width={44} height={44} />
            <span className="hdr__brand">{BRAND}</span>
          </Link>
          <nav className="hdr__nav" aria-label="Main">
            {NAV.map((l) => (
              <a key={l.href} href={l.href} className="ul-link" onClick={(e) => go(e, l.href)}>{l.label}</a>
            ))}
          </nav>
          <button
            className={`hdr__menu burger${open ? " is-open" : ""}`}
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <i /><i /><i />
          </button>
        </div>
      </header>
      <Menu open={open} onClose={() => setOpen(false)} />
    </>
  );
}
