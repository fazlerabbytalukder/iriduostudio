"use client";
import Lenis from "lenis";
import { useEffect } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

export function SmoothScroll() {
  useEffect(() => {
    history.scrollRestoration = "manual";
    window.scrollTo(0, 0);
    // Tab title swap
    const title = document.title;
    const onVis = () => { document.title = document.hidden ? "I'll wait." : title; };
    document.addEventListener("visibilitychange", onVis);

    // Header-over-dark + header hide flags, shared by everyone
    let lastY = 0;
    const flags = () => {
      const y = window.scrollY;
      const root = document.documentElement;
      // any number of dark sections can flip the header / page flags
      let onDark = false, midDark = false;
      document.querySelectorAll<HTMLElement>("[data-dark]").forEach((dark) => {
        const r = dark.getBoundingClientRect();
        if (r.top <= 36 && r.bottom >= 36) onDark = true;
        if (r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.5) midDark = true;
      });
      root.classList.toggle("on-dark", midDark);
      // sections with solid cards hide the grid-line overlay while they fill the middle of the viewport
      let solid = false;
      document.querySelectorAll<HTMLElement>("[data-solid]").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < innerHeight * 0.55 && r.bottom > innerHeight * 0.45) solid = true;
      });
      root.classList.toggle("grid-off", solid);
      root.classList.toggle("hdr-dark", onDark);
      const dir = y > lastY + 2 ? 1 : y < lastY - 2 ? -1 : 0;
      if (dir === 1 && y > 120) root.style.setProperty("--header-hidden", "1");
      if (dir === -1 || y <= 120) root.style.setProperty("--header-hidden", "0");
      if (dir) lastY = y;
      window.dispatchEvent(new CustomEvent("mz:scroll", { detail: { y, hidden: root.style.getPropertyValue("--header-hidden") === "1", onDark } }));
    };

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      window.addEventListener("scroll", flags, { passive: true });
      return () => { window.removeEventListener("scroll", flags); document.removeEventListener("visibilitychange", onVis); };
    }
    const lenis = new Lenis({ lerp: 0.165, wheelMultiplier: 1.25 });
    lenis.on("scroll", ScrollTrigger.update);
    lenis.on("scroll", flags);
    const raf = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    (window as unknown as { lenis: Lenis }).lenis = lenis;
    if (document.documentElement.hasAttribute("data-intro")) lenis.stop();
    flags();
    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);
  return null;
}
