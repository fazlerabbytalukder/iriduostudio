"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { spring, tokens } from "@/lib/motion";
import { Clock } from "./Clock";
import { Menu } from "./Menu";

export function Header() {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [dark, setDark] = useState(false);
  const roll = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const on = (e: Event) => {
      const d = (e as CustomEvent<{ hidden: boolean; onDark: boolean }>).detail;
      setHidden(d.hidden);
      setDark(d.onDark);
    };
    window.addEventListener("mz:scroll", on);
    return () => window.removeEventListener("mz:scroll", on);
  }, []);

  const rollTo = (up: boolean) => gsap.to(roll.current, { yPercent: up ? -100 : 0, ...spring(tokens.micro), overwrite: true });
  useEffect(() => { rollTo(open); }, [open]);

  return (
    <>
      <header className={`hdr${hidden && !open ? " is-hidden" : ""}${dark ? " is-dark" : ""}${open ? " menu-open" : ""}`}>
        <div className="hdr__bar">
          <Link href="/" className="hdr__logo" aria-label="Moiséz home" onClick={() => setOpen(false)}>
            <img src="/images/moisez_logo.svg" alt="Moiséz" width={100} height={24} />
          </Link>
          <p className="hdr__text hdr__loc" style={{ margin: 0 }}>
            Based in Montevideo<br />
            Working globally ( <Clock /> GMT-3)
          </p>
          <div className="hdr__text hdr__status">
            <span className="led" aria-hidden />
            <span>Available</span>
          </div>
          <button
            className="hdr__text hdr__menu"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((v) => !v)}
            onMouseEnter={() => !open && rollTo(true)}
            onMouseLeave={() => !open && rollTo(false)}
          >
            <span className="roll">
              <span ref={roll} data-text="Close">Menu</span>
            </span>
          </button>
        </div>
      </header>
      <Menu open={open} onClose={() => setOpen(false)} />
    </>
  );
}
