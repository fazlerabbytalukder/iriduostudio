"use client";
import { useEffect, useState } from "react";
import { getLenis } from "@/lib/motion";

/** App-style tab bar for phones & tablets (hidden on desktop via CSS). */
type Tab = { id: string; label: string; href: string; icon: React.ReactNode };

const I = {
  home: <path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z" />,
  work: <><rect x="3.5" y="4" width="7" height="7" rx="2" /><rect x="13.5" y="4" width="7" height="7" rx="2" /><rect x="3.5" y="14" width="7" height="6" rx="2" /><rect x="13.5" y="14" width="7" height="6" rx="2" /></>,
  faq: <><path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 3.5V17A2.5 2.5 0 0 1 4 14.5z" /><path d="M10 9a2 2 0 1 1 2.8 1.8c-.5.3-.8.7-.8 1.2v.3" /><circle cx="12" cy="14.6" r=".4" /></>,
  stack: <><path d="m12 3.5 8.5 4.5-8.5 4.5L3.5 8z" /><path d="m3.5 12 8.5 4.5 8.5-4.5" /><path d="m3.5 16 8.5 4.5 8.5-4.5" /></>,
};

const LEFT: Tab[] = [
  { id: "top", label: "Home", href: "#top", icon: I.home },
  { id: "work", label: "Work", href: "#work", icon: I.work },
];
const RIGHT: Tab[] = [
  { id: "faq", label: "FAQ", href: "#faq", icon: I.faq },
  { id: "stack", label: "Stack", href: "#stack", icon: I.stack },
];
const WATCH = ["work", "faq", "stack", "contact"];

export function BottomNav() {
  const [active, setActive] = useState("top");

  // active tab = the section under the middle of the screen
  useEffect(() => {
    const update = () => {
      const mid = innerHeight * 0.45;
      let cur = "top";
      for (const id of WATCH) {
        const el = document.getElementById(id);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.top <= mid && r.bottom > mid) cur = id;
      }
      setActive(cur);
    };
    update();
    window.addEventListener("mz:scroll", update);
    window.addEventListener("scroll", update, { passive: true });
    return () => { window.removeEventListener("mz:scroll", update); window.removeEventListener("scroll", update); };
  }, []);

  const go = (e: React.MouseEvent, href: string) => {
    e.preventDefault();
    const l = getLenis();
    if (href === "#top") { if (l) l.scrollTo(0, { duration: 1.2 }); else scrollTo({ top: 0, behavior: "smooth" }); return; }
    const el = document.querySelector<HTMLElement>(href);
    if (!el) return;
    if (l) l.scrollTo(el, { duration: 1.2 }); else el.scrollIntoView({ behavior: "smooth" });
  };

  const tab = (t: Tab) => (
    <a key={t.id} href={t.href} className={`bnav__tab${active === t.id ? " is-active" : ""}`} aria-current={active === t.id ? "page" : undefined} onClick={(e) => go(e, t.href)}>
      <svg viewBox="0 0 24 24" aria-hidden>{t.icon}</svg>
      <span>{t.label}</span>
    </a>
  );

  return (
    <nav className="bnav" aria-label="Quick navigation">
      <div className="bnav__bar">
        {LEFT.map(tab)}
        <a href="#contact" className={`bnav__cta${active === "contact" ? " is-active" : ""}`} onClick={(e) => go(e, "#contact")} aria-label="Start your app: contact us">
          <span className="bnav__cta-btn"><img src="/images/logo.png" alt="" width={56} height={56} draggable={false} /></span>
          <span>Start</span>
        </a>
        {RIGHT.map(tab)}
      </div>
    </nav>
  );
}
