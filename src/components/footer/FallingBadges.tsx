"use client";
import { useEffect, useRef } from "react";
import { reducedMotion } from "@/lib/motion";

// Studio mark on rounded badges in the brand palette (256×256, transparent corners). Generated from logo.png.
const SHAPES = ["blue", "ink", "cyan", "paper", "green", "sky"].map((c) => `/images/badges/badge-${c}.png`);

/** Matter.js badges that fall onto the footer headline. Lazy-loaded, runs only while in view. */
export function FallingBadges({ obstacles }: { obstacles: React.RefObject<HTMLElement | null> }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion()) return;
    const el = host.current!;
    let destroy: (() => void) | null = null;
    let inView = false;
    let builtW = 0;
    let cancelled = false;

    const build = async () => {
      const Matter = (await import("matter-js")).default;
      if (cancelled) return;
      destroy?.();
      const { Engine, Render, Runner, Bodies, Composite, Mouse, MouseConstraint, Events } = Matter;
      const W = el.clientWidth + 2, H = el.clientHeight + 2;
      builtW = el.clientWidth;
      const mobile = innerWidth <= 767, tablet = innerWidth <= 991;
      const COUNT = mobile ? 4 : SHAPES.length; // one of each colour on desktop
      const SIZE = W / (mobile ? 6 : tablet ? 9 : 12.5);
      const SCALE = SIZE / 256;

      const engine = Engine.create();
      engine.gravity.y = 1.1;
      const render = Render.create({
        element: el,
        engine,
        options: { width: W, height: H, wireframes: false, background: "transparent", pixelRatio: Math.min(2, devicePixelRatio) },
      });
      const wall = { isStatic: true, render: { visible: false } };
      const T = 200;
      Composite.add(engine.world, [
        Bodies.rectangle(W / 2, H + T / 2, W * 2, T, wall),
        Bodies.rectangle(-T / 2, H / 2, T, H * 4, wall),
        Bodies.rectangle(W + T / 2, H / 2, T, H * 4, wall),
        Bodies.rectangle(W / 2, -H * 1.5 - T / 2, W * 2, T, wall),
      ]);
      // headline lines are invisible static shelves
      const hr = el.getBoundingClientRect();
      obstacles.current?.querySelectorAll<HTMLElement>(".footer__line").forEach((ln) => {
        const r = ln.getBoundingClientRect();
        const top = r.top + r.height * 0.12 - hr.top;
        const h = r.height * 0.76;
        Composite.add(engine.world, Bodies.rectangle(r.left - hr.left + r.width / 2, top + h / 2, r.width * 0.98, h, { ...wall, chamfer: { radius: 6 } }));
      });

      const mouse = Mouse.create(render.canvas);
      const mc = MouseConstraint.create(engine, { mouse, constraint: { stiffness: 0.2, render: { visible: false } } });
      // let the page keep scrolling over the canvas
      const m = mouse as unknown as { element: HTMLElement; mousewheel: EventListener };
      m.element.removeEventListener("wheel", m.mousewheel);
      m.element.removeEventListener("mousewheel", m.mousewheel);
      m.element.removeEventListener("DOMMouseScroll", m.mousewheel);
      Composite.add(engine.world, mc);
      render.mouse = mouse;
      Events.on(mc, "startdrag", () => (el.style.cursor = "grabbing"));
      Events.on(mc, "enddrag", () => (el.style.cursor = ""));

      let n = 0;
      const spawn = setInterval(() => {
        if (n >= COUNT) return clearInterval(spawn);
        // first drop lands on the right side of the headline (desktop); mobile uses the full width
        const from = mobile ? 0 : W * 0.32;
        const x = from + SIZE / 2 + Math.random() * (W - from - SIZE);
        Composite.add(
          engine.world,
          Bodies.rectangle(x, -SIZE * (1 + Math.random()), SIZE, SIZE, {
            chamfer: { radius: SIZE * 0.3 },
            restitution: 0.65,
            frictionAir: 0.002,
            angle: Math.random() * Math.PI,
            render: { sprite: { texture: SHAPES[n % SHAPES.length], xScale: SCALE, yScale: SCALE } },
          })
        );
        n++;
      }, 100);

      const runner = Runner.create();
      Render.run(render);
      Runner.run(runner, engine);
      if (!inView) { runner.enabled = false; }

      // mobile tilt
      const tilt = (e: DeviceOrientationEvent) => {
        if (e.gamma == null || e.beta == null) return;
        engine.gravity.x = Math.max(-1, Math.min(1, e.gamma / 45));
        engine.gravity.y = Math.max(-0.2, Math.min(1.4, e.beta / 45));
      };
      if (mobile) window.addEventListener("deviceorientation", tilt);

      ctl = { runner };
      destroy = () => {
        clearInterval(spawn);
        window.removeEventListener("deviceorientation", tilt);
        Render.stop(render);
        Runner.stop(runner);
        Composite.clear(engine.world, false);
        Engine.clear(engine);
        render.canvas.remove();
        ctl = null;
        destroy = null;
      };
    };

    let ctl: { runner: { enabled: boolean } } | null = null;
    const io = new IntersectionObserver(
      ([e]) => {
        inView = e.intersectionRatio >= 0.2;
        if (inView && !destroy) build();
        if (ctl) ctl.runner.enabled = inView;
      },
      { threshold: [0, 0.2, 0.5] }
    );
    io.observe(el.parentElement!);
    let t: ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(t);
      t = setTimeout(() => { if (destroy && Math.abs(el.clientWidth - builtW) > 2) build(); }, 250);
    };
    window.addEventListener("resize", onResize);
    return () => { cancelled = true; io.disconnect(); window.removeEventListener("resize", onResize); destroy?.(); };
  }, [obstacles]);

  return <div className="footer__canvas" ref={host} aria-hidden />;
}
