"use client";
import { useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { reducedMotion } from "@/lib/motion";

type P = [number, number];

/*
 * One continuous pencil line → a sign over a door → a can → a phone.
 * Geometry is a simplified polyline (stage px at the layout's ideal size), drawn with a
 * Catmull-Rom spline so it reads as a single hand-drawn stroke.
 *  - WIDE: desktop & tablet (scaled to stage width, left-anchored)
 *  - TALL: mobile (≤767px), the line snakes through three rows
 */
const parse = (s: string): P[] => s.split(",").map((p) => p.trim().split(" ").map(Number) as P);

const WIDE = {
  w: 1856,
  h: 480,
  line: parse(
    "33 377,34 352,38 324,37 302,41 296,46 301,47 308,44 333,45 342,52 369,60 376,67 370,72 357,72 348,68 318,71 307,77 301,82 306,92 336,93 361,95 366,100 362,104 353,106 321,109 313,113 307,118 312,136 341,140 354,135 384,141 427,144 435,153 435,170 428,182 427,209 432,231 434,262 443,271 442,295 434,327 431,324 419,324 410,332 386,333 375,329 329,320 304,319 295,324 265,326 242,332 216,330 204,323 178,325 160,362 159,399 170,449 167,470 161,469 152,474 132,528 137,561 127,574 126,573 94,581 58,576 35,551 36,519 42,486 33,442 29,431 30,400 37,352 33,318 26,287 31,262 33,241 37,235 36,229 63,231 83,260 84,281 80,298 83,307 80,327 69,334 69,344 74,358 92,364 96,369 95,377 91,392 69,401 66,407 68,426 85,434 89,441 88,464 78,470 77,494 91,503 93,513 89,521 81,498 84,423 77,384 84,341 86,298 81,236 85,238 98,233 129,283 133,313 128,329 129,329 163," +
      "367 168,447 160,472 163,470 220,476 261,475 309,473 313,464 312,457 317,453 316,451 312,454 306,458 306,461 310,463 319,470 371,468 410,469 430,471 434,499 435,535 431,615 435,647 431,693 429,734 433,782 432,816 429,883 433,884 414,881 380,881 334,885 293,881 218,889 210,907 205,936 201,993 199,1012 200,1036 205,1049 211,1054 215,1055 222,1051 227,1018 238,991 242,950 243,899 232,887 225,883 220,880 222,880 224,889 232,905 236,943 242,991 243,1012 241,1036 234,1048 228,1055 221,1056 242,1053 292,1044 298,1029 303,1000 310,979 311,940 309,920 305,889 296,884 292,882 288,882 341,880 368,883 375,891 380,906 385,933 389,997 389,1038 382,1052 375,1054 369,1055 431,1268 433,1470 431,1515 377,1489 165,1487 144,1490 135,1497 127,1507 123,1603 110,1612 111,1620 115,1626 122,1630 133,1658 360,1657 369,1654 376,1650 381,1642 385,1537 399,1526 395,1518 387,1515 379,1526 367,1525 365,1499 153,1618 138,1644 352,1526 366,1527 382,1529 383,1609 373"
  ),
  screen: parse("1499 153,1618 138,1644 352,1526 366"),
  // where each object is finished: its tag appears once the pen passes it
  ends: { sign: [499, 435] as P, can: [1055, 431] as P, phone: [1609, 373] as P },
  // tag x (phone tag is right-aligned to x); y = baseline, tags sit 22px under it
  tags: { sign: [232, 432] as P, can: [882, 432] as P, phone: [1658, 432] as P },
};

const TALL: typeof WIDE = {
  w: 326,
  h: 576,
  line: parse(
    "10 157,13 134,12 132,11 133,16 151,18 155,20 151,22 134,25 131,28 138,31 151,38 139,37 137,36 139,41 151,58 176,68 176,94 171,107 171,107 131,111 99,108 72,108 65,154 62,163 63,165 52,181 54,208 54,209 33,208 15,184 17,105 11,71 15,71 34,90 33,97 35,106 31,110 30,114 31,120 39,123 40,129 39,137 31,150 39,154 38,164 31,175 36,183 35,179 37,165 38,87 33,72 34,71 34,72 52,110 52,110 65,111 65,140 69,164 68,164 96,167 125,162 126,160 128,157 127,156 125,157 123,159 122,161 124,165 174,181 175,213 172,261 171,304 174,307 248,304 286,303 330,305 363,250 363,218 361,137 364,95 362,33 363,36 362,48 362,50 279,53 276,62 273,84 270,104 272,115 275,118 278,118 280,116 283,110 285,98 287,81 287,57 284,51 282,49 279,48 280,49 282,60 286,81 288,107 285,114 283,117 279,117 306,115 309,109 311,87 314,59 312,51 309,49 307,49 338,54 341,70 345,94 346,109 344,115 341,117 338,117 363,304 363,304 558,250 559,49 559," +
      "59 559,76 537,65 447,66 442,69 438,73 436,114 431,119 434,122 439,133 529,132 536,126 540,86 545,81 544,78 541,77 537,81 532,70 448,117 442,127 527,81 533,81 539,114 536"
  ),
  screen: parse("70 448,117 442,127 527,81 533"),
  ends: { sign: [165, 174] as P, can: [117, 363] as P, phone: [114, 536] as P },
  tags: { sign: [71, 183] as P, can: [49, 373] as P, phone: [59, 569] as P },
};

type Layout = typeof WIDE;

/** Catmull-Rom → cubic Bézier path. */
function smoothPath(pts: P[]) {
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] ?? p2;
    const c1x = p1[0] + (p2[0] - p0[0]) / 6, c1y = p1[1] + (p2[1] - p0[1]) / 6;
    const c2x = p2[0] - (p3[0] - p1[0]) / 6, c2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += `C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2[0]} ${p2[1]}`;
  }
  return d;
}

/** fraction of the polyline length at which vertex `pt` is reached */
function fractionAt(pts: P[], pt: P) {
  let total = 0, at = 0, best = Infinity;
  const cum = [0];
  for (let i = 1; i < pts.length; i++) { total += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); cum.push(total); }
  pts.forEach((p, i) => { const dd = Math.hypot(p[0] - pt[0], p[1] - pt[1]); if (dd < best) { best = dd; at = cum[i]; } });
  return at / total;
}

const TEXT = { sign: "A sign over a door", can: "A label on a can", phone: "A screen in someone's hand" } as const;

export function HelloLine() {
  const stage = useRef<HTMLDivElement>(null);
  const path = useRef<SVGPathElement>(null);
  const dot = useRef<SVGCircleElement>(null);
  const [layout, setLayout] = useState<Layout | null>(null);
  const [box, setBox] = useState({ s: 1, ox: 0, oy: 0 });
  const [on, setOn] = useState({ sign: false, can: false, phone: false, screen: false });

  // pick layout + fit (wide: left-anchored, vertically centred; tall: centred)
  useEffect(() => {
    const el = stage.current!;
    const ro = new ResizeObserver(() => {
      const { width, height } = el.getBoundingClientRect();
      const L = window.matchMedia("(max-width: 767px)").matches ? TALL : WIDE;
      const s = Math.min(width / L.w, height / L.h);
      setLayout(L);
      setBox({ s, ox: L === TALL ? (width - L.w * s) / 2 : 0, oy: (height - L.h * s) / 2 });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!layout) return;
    const p = path.current!;
    const total = p.getTotalLength();
    p.style.strokeDasharray = `${total + 1} ${total + 1}`;
    const marks = {
      sign: fractionAt(layout.line, layout.ends.sign),
      can: fractionAt(layout.line, layout.ends.can),
      phone: fractionAt(layout.line, layout.ends.phone),
    };
    let lastOn = "";
    const set = (prog: number) => {
      p.style.strokeDashoffset = String(total + 1 - total * prog);
      const q = p.getPointAtLength(total * prog);
      dot.current!.setAttribute("cx", String(q.x));
      dot.current!.setAttribute("cy", String(q.y));
      dot.current!.style.opacity = prog > 0.001 ? "1" : "0";
      const next = { sign: prog >= marks.sign, can: prog >= marks.can, phone: prog >= marks.phone * 0.995, screen: prog >= 0.995 };
      const key = JSON.stringify(next);
      if (key !== lastOn) { lastOn = key; setOn(next); }
    };
    if (reducedMotion()) { set(1); return; }
    set(0);
    const st = ScrollTrigger.create({
      trigger: stage.current,
      start: "top 90%",
      end: "bottom 55%",
      scrub: 0.6,
      onUpdate: (self) => set(self.progress),
    });
    return () => st.kill();
  }, [layout, box.s]);


  const tall = layout === TALL;
  return (
    <div className="home-hello__stage" ref={stage} aria-label="A single pencil line becomes a shop sign over a door, a can, and a phone." role="img">
      <svg className="home-hello__svg" aria-hidden>
        <defs>
          <linearGradient id="ink" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={layout?.h ?? 480}>
            <stop offset="0" stopColor="#a6a09b" />
            <stop offset=".55" stopColor="#5d5b59" />
            <stop offset="1" stopColor="#1c1917" />
          </linearGradient>
        </defs>
        {layout && (
          <g transform={`translate(${box.ox} ${box.oy}) scale(${box.s})`}>
            <polygon className={`home-hello__screen${on.screen ? " is-on" : ""}`} points={layout.screen.map((p) => p.join(",")).join(" ")} />
            <path key={tall ? "t" : "w"} ref={path} className="home-hello__path" d={smoothPath(layout.line)} style={{ strokeDasharray: "99999 99999", strokeDashoffset: 99999 }} />
            <circle ref={dot} r={3.2 / box.s} fill="#f54900" style={{ opacity: 0 }} />
          </g>
        )}
      </svg>
      {layout &&
        (["sign", "can", "phone"] as const).map((k) => {
          const [x, y] = layout.tags[k];
          const style: React.CSSProperties = tall
            ? { left: box.ox + x * box.s, top: box.oy + y * box.s }
            : k === "phone"
              ? { left: box.ox + x * box.s, top: box.oy + y * box.s + 22, translate: "-100% 0" }
              : { left: box.ox + x * box.s, top: box.oy + y * box.s + 22 };
          return (
            <span key={k} className={`home-label home-hello__tag${on[k] ? " is-on" : ""}`} style={style}>
              {TEXT[k]}
            </span>
          );
        })}
    </div>
  );
}
