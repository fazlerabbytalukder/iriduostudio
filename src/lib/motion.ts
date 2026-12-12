// Port of the original spring() helper: duration + bounce -> { duration, ease } for GSAP.
export type SpringOpts = { duration?: number; bounce?: number };

const cache = new Map<string, { duration: number; ease: (p: number) => number }>();

export function spring({ duration = 0.5, bounce = 0 }: SpringOpts = {}) {
  const key = `${duration}|${bounce}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const w = (2 * Math.PI) / duration;
  const z = 1 - Math.max(-1, Math.min(bounce, 0.99));
  let f: (t: number) => number;
  if (Math.abs(z - 1) < 1e-6) f = (t) => 1 - (1 + w * t) * Math.exp(-w * t);
  else if (z < 1) {
    const wd = w * Math.sqrt(1 - z * z);
    f = (t) => 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));
  } else {
    const a = w * Math.sqrt(z * z - 1), r1 = -z * w + a, r2 = -z * w - a;
    f = (t) => 1 - (r2 * Math.exp(r1 * t) - r1 * Math.exp(r2 * t)) / (r2 - r1);
  }
  let settle = 0;
  for (let t = 0; t < duration * 10; t += 1 / 240) if (Math.abs(1 - f(t)) > 5e-4) settle = t;
  const d = Math.ceil((settle + 1 / 240) * 100) / 100;
  const out = { duration: d, ease: (p: number) => (p >= 1 ? 1 : f(p * d)) };
  cache.set(key, out);
  return out;
}

export const tokens = {
  micro: { duration: 0.3, bounce: 0.15 },
  smooth: { duration: 0.5, bounce: 0 },
  reveal: { duration: 0.55, bounce: 0 },
  hero: { duration: 0.62, bounce: 0 },
  page: { duration: 0.42, bounce: 0 },
  dropY: { duration: 0.75, bounce: 0.12 },
  dropX: { duration: 0.9, bounce: 0 },
  tilt: { duration: 0.95, bounce: 0.22 },
  press: { duration: 0.7, bounce: 0 },
  lift: { duration: 0.28, bounce: 0 },
  lean: { duration: 0.35, bounce: 0.18 },
  glide: { duration: 0.6, bounce: 0 },
} as const;

export const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Fires once the hero may start its entrance (after the intro, or immediately). */
export function onHeroGo(cb: () => void) {
  if (typeof window === "undefined") return () => {};
  const w = window as unknown as { __heroGo?: boolean };
  if (w.__heroGo) { cb(); return () => {}; }
  const h = () => cb();
  window.addEventListener("hero:go", h, { once: true });
  return () => window.removeEventListener("hero:go", h);
}
export function fireHeroGo() {
  const w = window as unknown as { __heroGo?: boolean };
  if (w.__heroGo) return;
  w.__heroGo = true;
  window.dispatchEvent(new Event("hero:go"));
}

export function getLenis(): { scrollTo: (t: number | string | HTMLElement, o?: object) => void; stop: () => void; start: () => void } | undefined {
  return (window as unknown as { lenis?: never }).lenis;
}
