"use client";
import { useEffect, useRef } from "react";

export function ScrollMeter() {
  const root = useRef<HTMLDivElement>(null);
  const thumb = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let raf = 0, lastY = -1, idleT: ReturnType<typeof setTimeout> | undefined;
    const tick = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      const y = scrollY;
      if (y !== lastY) {
        lastY = y;
        const p = max > 0 ? y / max : 0;
        if (thumb.current) thumb.current.style.transform = `translateY(${p * 700}%)`;
        root.current?.classList.remove("is-idle");
        clearTimeout(idleT);
        idleT = setTimeout(() => root.current?.classList.add("is-idle"), 1000);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); clearTimeout(idleT); };
  }, []);
  return (
    <div className="scroll-meter is-idle" ref={root} aria-hidden>
      <div className="scroll-meter__thumb" ref={thumb} />
    </div>
  );
}
