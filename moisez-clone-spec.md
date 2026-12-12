# Moiséz (moisez.com) — Pixel-Perfect Clone Spec
**Stack:** Next.js 15+ (App Router) · TypeScript · Tailwind CSS v4 · GSAP 3 (ScrollTrigger, CustomEase) · Lenis · Matter.js

Observed live at a true **1920 × 1080** viewport, then re-checked at **834 × 1194** (tablet portrait) and **390 × 844** (mobile). All px values below are measured at 1920 unless noted. The original is a hand-coded Webflow export with Barba.js page transitions; this spec rebuilds the **home page** plus global chrome (header, menu, footer, overlays).

> Assets: unzip `moisez-clone-images.zip` and copy its `public/` folder into your project root. Paths mirror the live site (`/images/...`), so every `src` below works unchanged.

---

## 0. Quick checklist

| Area | What makes it "pixel perfect" |
|---|---|
| Fluid scale | Root font-size = `viewport / 120` at desktop (16px @ 1920). Everything is in `em`. |
| Grid | 12 columns, **no gutter**, 32px side padding (2em). 6 columns ≤ 767px. |
| Type | Saans (variable 300–900) + Office Code Pro (mono labels, uppercase). |
| Colors | `#f5f5f4` sand bg, `#1c1917` ink, `#f54900` orange, `#a6a09b` stone. |
| Texture | Animated film grain overlay + faint 12-column vertical lines over everything. |
| Motion | Lenis smooth scroll, spring-based easings, clip-path reveals, sticky stacking cards, draggable kerning, Matter.js falling badges in the footer. |

---

## 1. Project setup

```bash
npx create-next-app@latest moisez-clone --ts --tailwind --app --eslint --src-dir
cd moisez-clone
npm i gsap lenis matter-js
npm i -D @types/matter-js
```

```
src/
  app/
    layout.tsx          // fonts, <SmoothScroll>, global chrome
    page.tsx            // home sections
    globals.css         // tokens, fluid scale, utilities
  components/
    chrome/Grain.tsx
    chrome/GridLines.tsx
    chrome/ChromeEdges.tsx
    chrome/ProgressiveBlur.tsx
    chrome/ScrollMeter.tsx
    chrome/HoverTag.tsx
    chrome/Intro.tsx            // first-visit bouncing-ball column reveal
    header/Header.tsx
    header/Clock.tsx
    header/Menu.tsx
    home/Hero.tsx
    home/HeroSlot.tsx
    home/Hello.tsx
    home/HelloLine.tsx          // single-line drawing (SVG path, scroll-drawn)
    home/Work.tsx
    home/WorkCard.tsx
    home/Details.tsx            // kerning playground
    footer/Footer.tsx
    footer/FallingBadges.tsx    // Matter.js
    ui/Underline.tsx            // hand-drawn SVG underline w/ draw animation
    ui/LineButton.tsx
  lib/
    motion.ts                   // spring easing generator + tokens
    gsap.ts                     // plugin registration, CustomEase "osmo"
  public/
    images/...                  // from the zip
    fonts/...                   // you supply (see §2.2)
```

---

## 2. Design tokens

### 2.1 Colors

| Token | Value | Use |
|---|---|---|
| `--sand` | `#f5f5f4` | Page background, menu top band, cards |
| `--dark-brown` (ink) | `#1c1917` | Text, dark section bg, menu bg |
| `--main` (orange) | `#f54900` | Accent: underlines, kerning tags, hover fills, transition columns, intro columns |
| `--light-stone` | `#a6a09b` | Graphite tone in the line drawing |
| `--rule` | `color-mix(in srgb, #1c1917 22%, #f5f5f4)` | Hairlines (card top border, "see all" borders) |
| `--muted` | `color-mix(in srgb, #1c1917 62%, #f5f5f4)` | Secondary body copy (≈ `rgb(110,109,107)`) |
| `--success` | `#0ba954` | "Available" LED |
| footer dark layer | `#201d1d` | Parallax darkening layer behind the footer |
| Project tones | Tribu `#3a1e12` · TSG `#22318a` · 21 Movement `#36412a` · Footy `#0f4c33` · InZone `#33275f` | Placeholder bg behind images & page-transition tint |

### 2.2 Fonts

| Family | File | Notes |
|---|---|---|
| **Saans** (variable, wght 300–900, + italics) | `SaansVF.woff2`, `SaansVFItalics.woff2` | Commercial typeface (Displaay). **Not included in the zip** — buy a license, or substitute *Inter Tight* / *Geist* for a near match (metrics will drift slightly). |
| **Office Code Pro** Regular 400 | `officecodepro-regular.woff2` | Open-source (OFL) mono; download from its GitHub repo. |

```tsx
// src/app/layout.tsx
import localFont from "next/font/local";
const saans = localFont({
  src: [
    { path: "../../public/fonts/SaansVF.woff2", weight: "300 900", style: "normal" },
    { path: "../../public/fonts/SaansVFItalics.woff2", weight: "300 900", style: "italic" },
  ],
  variable: "--font-saans", display: "swap",
});
const mono = localFont({
  src: "../../public/fonts/officecodepro-regular.woff2",
  weight: "400", variable: "--font-mono", display: "swap",
});
```

### 2.3 The fluid scale (most important part)

The whole site scales from one number. `body { font-size: var(--size-font) }` and every dimension is in `em`:

```css
:root {
  --size-unit: 16;
  --size-container-ideal: 1920;
  --size-container-min: 992px;
  --size-container-max: 100vw;
  --size-container: clamp(var(--size-container-min), 100vw, var(--size-container-max));
  --size-font: calc(var(--size-container) / (var(--size-container-ideal) / var(--size-unit)));
  --container-padding: 2em;
}
@media (max-width: 991px) { :root { --size-container-ideal: 834; --size-container-min: 768px; --size-container-max: 991px; } }
@media (max-width: 767px) { :root { --size-container-ideal: 550; --size-container-min: 480px; --size-container-max: 767px; } }
@media (max-width: 479px) { :root { --size-container-ideal: 390; --size-container-min: 320px; --size-container-max: 479px; } }
body { font-size: var(--size-font); }
```

Result: 16px at 1920 / 834 / 550 / 390 widths, scaling linearly in between.

Extra multipliers used by components:

```css
:root {
  --about-pad: calc(2 * var(--size-font));          /* 32px side padding */
  --about-cols: 12;
  --about-col: calc((100vw - 2 * var(--about-pad)) / var(--about-cols)); /* 154.67px @1920 */
  --shell-k: 1;
}
@media (min-width: 768px) and (max-width: 991px) { :root { --shell-k: .6; } }
@media (min-width: 480px) and (max-width: 767px)  { :root { --shell-k: 1.414; --about-cols: 6; } }
@media (max-width: 479px)                         { :root { --about-cols: 6; } }

.home {
  --home-header: max(72px, calc(var(--size-font) * 3.05));
  --home-foot: max(7.5vh, 5em);
  --home-hero: min(19.1em, calc((88.5svh - var(--home-foot) - var(--home-header) - 5em) / 2.58));
  --home-statement: 4em;     /* 64px */
  --home-body-l: 2.1em;      /* 33.6px */
  --home-label: min(.95em, 16px); /* 15.2px */
  --home-rule: color-mix(in srgb, var(--dark-brown) 22%, var(--sand));
  font-size: calc(1em * var(--shell-k));
}
@media (min-width: 768px) and (max-width: 991px) {
  .home { --home-hero: min(13.2em, calc((88.5svh - var(--home-foot) - var(--home-header) - 5em) / 2.58));
          --home-statement: 3.4em; --home-body-l: 1.8em; --home-label: 1em; --home-header: 60px; }
}
@media (max-width: 767px) {
  .home { --home-hero: calc(5.92 * var(--about-col) / 3.66);
          --home-statement: 1.95em; --home-body-l: 1.2em; --home-label: .72em; --home-header: 60px; }
}
```

> Hero headline size is **height-driven** on desktop: at 1920×1080 it resolves to **280.15px**. On a taller/shorter window it changes — that is intended.

### 2.4 Type styles

| Name | Font | Size @1920 | Weight | Line-height | Letter-spacing | Transform |
|---|---|---|---|---|---|---|
| Hero title | Saans | `var(--home-hero)` = 280.15px | 500 | .86 | -.055em | uppercase |
| Statement (`.home-statement`) | Saans | 4em = 64px | 400 | 1.02 | -.045em | — (`text-wrap: pretty`) |
| Body L (hero lead) | Saans | 2.1em = 33.6px | 400 | 1.18 | -.025em | — |
| Hello text | Saans | `max(18px, 2.3em)` = 36.8px | 400 | 1.12 | -.025em | — |
| Hello muted | Saans | `max(14px, min(1.45em, 23.2px))` | 400 | 1.32 | -.012em | color muted |
| Card line | Saans | `max(15px, min(1.35em, 21.6px))` | 400 | 1.25 | -.01em | — |
| Label (`.home-label`) | Office Code Pro | `max(10px, var(--home-label))` = 15.2px | 400 | 1.35 | .04em | uppercase |
| Nav text | Office Code Pro | `min(1em,16px)` | 400 | 1.2 | normal | uppercase |
| Kerning word | Saans | 464px (≈24.17vw) | 400 | .78 | -.055em | — |
| Kerning tags | Office Code Pro | `max(10px, min(size-font, 16px))` | 400 | 1 | .04em | tabular-nums, orange |
| Footer "Let's talk" | Saans | 4em = 64px | 600 (`wght` 670) | 1 | -.045em | — |
| Footer links | Saans | `min(1.5em, 24px)` | 600 | 1.2 | -.03em | — |
| Footer big lines | Saans | 162px | 500 | .84 | -.055em | uppercase, nowrap |
| Menu words | Saans | 8.4em = 134.4px | 500 | .92 | -.055em | uppercase |

Label number prefix (`01`, `02`, `03`): `margin-right: .9em; opacity: .66`.

### 2.5 Motion tokens

```ts
// src/lib/gsap.ts
import gsap from "gsap"; import { ScrollTrigger } from "gsap/ScrollTrigger"; import { CustomEase } from "gsap/CustomEase";
gsap.registerPlugin(ScrollTrigger, CustomEase);
CustomEase.create("osmo", "0.625, 0.05, 0, 1");
CustomEase.create("energy", "M0,0 C0.32,0.72 0,1 1,1");
gsap.defaults({ ease: "osmo", duration: 0.6 });
export { gsap, ScrollTrigger };
```

The site generates **spring easings** (duration + bounce, like Framer/SwiftUI springs) and passes them to GSAP:

```ts
// src/lib/motion.ts — port of the original spring() helper
export function spring({ duration = 0.5, bounce = 0 } = {}) {
  const w = (2 * Math.PI) / duration;
  const z = 1 - Math.max(-1, Math.min(bounce, 0.99));
  let f: (t: number) => number;
  if (Math.abs(z - 1) < 1e-6) f = t => 1 - (1 + w * t) * Math.exp(-w * t);
  else if (z < 1) { const wd = w * Math.sqrt(1 - z * z);
    f = t => 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t)); }
  else { const a = w * Math.sqrt(z * z - 1), r1 = -z * w + a, r2 = -z * w - a;
    f = t => 1 - (r2 * Math.exp(r1 * t) - r1 * Math.exp(r2 * t)) / (r2 - r1); }
  let settle = 0;
  for (let t = 0; t < duration * 10; t += 1 / 240) if (Math.abs(1 - f(t)) > 5e-4) settle = t;
  const d = Math.ceil((settle + 1 / 240) * 100) / 100;
  return { duration: d, ease: (p: number) => (p >= 1 ? 1 : f(p * d)) };
}
export const tokens = {
  micro: { duration: .3, bounce: .15 }, smooth: { duration: .5, bounce: 0 },
  reveal: { duration: .55, bounce: 0 }, hero: { duration: .62, bounce: 0 },
  page: { duration: .42, bounce: 0 }, dropY: { duration: .75, bounce: .12 },
  dropX: { duration: .9, bounce: 0 }, tilt: { duration: .95, bounce: .22 },
  press: { duration: .7, bounce: 0 }, lift: { duration: .28, bounce: 0 },
  lean: { duration: .35, bounce: .18 }, glide: { duration: .6, bounce: 0 },
};
```

CSS-side equivalents (used for hover transitions):

```css
:root {
  --e-smooth: linear(0,.0191,.0667,.1313,.2048,.2816,.3577,.4308,.4991,.562,.6189,.67,.7154,.7554,.7905,.821,.8475,.8704,.89,.9069,.9213,.9336,.9441,.9529,.9605,.9668,.9722,.9767,.9805,.9837,.9864,.9887,.9905,.9921,.9934,.9945,.9955,.9962,.9969,.9974,.9978,.9982,.9985,.9988,.999,.9992,.9993,.9994,1);
  --d-smooth: .8s;
  --cubic-default: cubic-bezier(.65,.05,0,1);
  --duration-default: .735s;
}
```

### 2.6 Tailwind v4 theme (globals.css)

```css
@import "tailwindcss";
@theme {
  --color-sand: #f5f5f4; --color-ink: #1c1917; --color-main: #f54900; --color-stone: #a6a09b;
  --color-success: #0ba954;
  --font-sans: var(--font-saans), Arial, sans-serif;
  --font-mono: var(--font-mono), monospace;
  --ease-osmo: cubic-bezier(.625,.05,0,1);
}
html { scrollbar-width: none; -webkit-font-smoothing: antialiased; -webkit-tap-highlight-color: transparent; }
body::-webkit-scrollbar { display: none; }
body { background: var(--color-sand); color: var(--color-ink); font-family: var(--font-sans); line-height: 1.25; }
img { user-select: none; -webkit-user-drag: none; }
```

Use Tailwind for layout utilities (`grid`, `col-start-*`, `sticky`…) and keep the em-based component values in CSS modules or `@layer components` — arbitrary `em` values (`text-[4em]`, `tracking-[-.045em]`) work fine too.

---

## 3. Layout grid

* `.home-grid`: `display:grid; grid-template-columns: repeat(var(--about-cols), minmax(0,1fr)); padding-inline: var(--about-pad);` → 12 × **154.67px**, gap 0, 32px padding at 1920.
* Page sections: `.home-section { position:relative; padding-block: 18vh; }`
* Main content sits above the footer: `main { position:relative; z-index:2; background:#f5f5f4; }` (the footer is revealed underneath with parallax).

---

## 4. Global chrome (fixed layers)

| Layer | Spec |
|---|---|
| **Grain** | `fixed inset-0 z-[999] pointer-events-none; background: url(/images/noise_1noise.avif) 50%/7.8125em auto; filter: contrast(125%) brightness(60%); opacity: .325` (`.2` ≤ 991px). Animate: `@keyframes grain{0%{background-position:0 0}20%{-.5em .3em}40%{.4em -.2em}60%{-.3em -.4em}80%{.2em .5em}}` at `.6s steps(1,end) infinite`. |
| **Grid lines** | Fixed full-screen flex row with `padding-inline: 2em`, 12 flex children each `border-right:1px solid #1c1917` (first also border-left), whole layer `opacity:.1`. Hide 6 of them ≤ 767px (6 visible). Visible on every section, including the dark one. |
| **Chrome edges** | Two fixed 3px bars (top and bottom), `background:#f5f5f4; z-index:2147483644`. |
| **Progressive blur** | Fixed bottom strip `height:15em`, 5 stacked layers with `backdrop-filter: blur(.09375em / .1875em / .375em / .75em / 1.5em)` and masks `linear-gradient(transparent 50%, #000 62.5%, #000 75%, transparent 87.5%)` … (step every 12.5%). Its strength `--blur-k` (0→1) = `min(smoothstep(scrollY / (vh*.12)), smoothstep(distanceToBottom / (vh*.2)))` — so it's **off at the very top and very bottom**, on in between, eased with the `smooth` spring. |
| **Scroll meter** | Thin vertical track on the right edge (~1px line, dark thumb ≈ 1/8 of viewport tall) showing scroll progress. |
| **Hover tag** | Cursor follower `[ Open the case ]` (mono label, sand bg, 1px rule border, `padding:.5em .7em`, shadow `0 .4em 1em rgba(28,25,23,.12)`). Appears (opacity + scale from top-left) when hovering any project slot/card; hidden on touch. |
| **Skip link** | `fixed top-3 left-3`, ink bg, mono uppercase .875rem, translated -200% until focused. |

---

## 5. Header

`fixed top-0 inset-x-0 z-100`, inner bar is a **12-col grid**, `height:72px; padding:1.5em 2em; background:#f5f5f4; border-bottom:1px solid rgba(28,25,23,.1)`.

| Item | Grid | Spec |
|---|---|---|
| Logo `/images/moisez_logo.svg` | col 1 | `max-height:1.5em` → 100×24 at (32,24). Hit area extended (`::after inset:-16px -12px`). |
| "BASED IN MONTEVIDEO / WORKING GLOBALLY ( 00:38 GMT-3)" | col 4/8 | Mono 16px uppercase, 2 lines, `line-height:1.2`. Clock = `Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'America/Montevideo'})`, refresh every 15s. |
| Status badge | col 8/10 | `gap:1rem`; LED `0.6rem` circle `#0ba954` + mono "AVAILABLE". |
| Menu toggle | col 12, `justify-self:end; margin-right:-1em` | Mono "MENU"; label is an overflow-hidden 1.5em-tall box containing a span with `::after{content:attr(data-text)}` positioned at `top:100%` → on hover/open the span rolls up (`yPercent:-100`, micro spring) to reveal "CLOSE". |

LED animation:
```css
.led{width:.6rem;height:.6rem;border-radius:50%;background:#0ba954;position:relative;animation:led-pulse 2s ease-in-out infinite}
.led::after{content:"";position:absolute;inset:0;border-radius:50%;background:inherit;animation:led-halo 2s ease-in-out infinite}
@keyframes led-pulse{0%,100%{box-shadow:0 0 .4rem .05rem #0ba954}50%{box-shadow:0 0 .7rem .15rem #0ba954}}
@keyframes led-halo{0%{transform:scale(1);opacity:.6}70%,100%{transform:scale(2.8);opacity:0}}
```

Header behavior: hides on scroll down / shows on scroll up (cards' sticky `top` follows it via `--header-hidden` 0/1). Over dark sections the header text turns sand and the logo gets `filter: invert(1)`.

**≤ 991px:** bar `height:60px; padding:0 2em`; location text and status badge hidden; only logo + MENU.

### 5.1 Fullscreen menu
* `fixed inset-0 z-44`, sand top band (header height) + **14 dark columns** (`<i>` × (12+2), `background:#1c1917`, `transform:scaleY(0)`, origin top, 1px inset left line `rgba(245,245,244,.1)`).
* Open: columns `scaleY 0→1` stagger **.016s** (smooth spring); rows' top hairlines `scaleX 0→1` stagger .06; words rise from a mask (`yPercent 100→0`, spring `{duration:.55,bounce:.14}`, stagger .05). Close: reverse with `.022s` step, content out `power2.in .2s`.
* Layout: 12-col grid. Left meta (col 1/4): "WRITE TO" info@moisez.com, "SOCIALS" Instagram / LinkedIn / Behance / Dribbble (24px), "© 2026 MOISÉZ…" at bottom. List (col 4/13, vertically centered): HOME, WORK, ABOUT, CONTACT at 8.4em uppercase, rows separated by `1px rgba(245,245,244,.2)`.
* Hover a row: other words fade to `rgba(245,245,244,.28)`; the hovered word slides right and an orange hand-drawn underline (`/images/underlines/underline-{10|02|07|01}.svg`) draws under it.
* Tablet: list full width, meta moves to a bottom row. Mobile: 6 cols, list top-aligned, socials 2-col grid, copyright hidden.

---

## 6. Sections (home)

### 6.1 Hero — "HOLD. SCROLL. WALK PAST."
```
section.home-hero  min-height:100svh; padding-block: calc(var(--home-header) + 5.5vh) var(--home-foot); margin-bottom:4.5vh; flex column
  h1 (grid col 1/-1)   280.15px / 500 / lh .86 / ls -.055em / uppercase
    line 1: "HOLD."                       + slot (--at:6)  → image box at x=960, y=165, 309×196
    line 2 (indent): "SCROLL."            margin-left: 2col; padding-left: calc(2col + .12em); slot (--at:0) sits in that padding (x≈341)
    line 3: "WALK" "PAST."(underlined)    + slot (--at:10) → right side
  .home-hero__sub (grid, margin-top:auto, padding-top:3vh, align-items:end)
    cue  (col 1/4): mono "SCROLL." + 1px × 2.4em vertical line
    lead (col 7/12): "I design brands and build the websites that sell them. Everything else is details, and I like details." 33.6px
```

Each line: `display:block; width:fit-content; white-space:nowrap; position:relative`. Each word sits in a mask: `.home-word{display:inline-block;overflow:hidden;margin:-.1em -.12em -.08em -.05em;padding:.1em .12em .08em .05em;vertical-align:top}`.

**Slots (image windows inside the headline):**
```css
.home-slot{position:absolute; top:.1186em; left:calc(var(--at) * var(--about-col));
  width:calc(2 * var(--about-col)); height:.7em; overflow:hidden;}
.home-ph{position:absolute; inset:0; background-color:var(--tone);
  background-image: radial-gradient(60% 55% at 50% 38%, rgba(255,255,255,.14), transparent 70%),
                    radial-gradient(70% 45% at 50% 105%, rgba(0,0,0,.45), transparent 70%);}
.home-ph > img{position:absolute; inset:0; width:100%; height:100%; object-fit:cover; object-position:var(--focus,50% 50%);}
```
Slot image stacks (each layer links to its project):

| Slot | Layers (in order) |
|---|---|
| Line 1 "print" | `tsg-bag`, `21-movement-business-card` (focus 27% 50%), `t-shirts-v4` |
| Line 2 "screen" | `tribu-2`, `footy-01` (focus 22% 50%), `inzone-07`, `tsg-mobile` |
| Line 3 "space" | `tsg-truck`, `21-movement-banner`, `tribu-4` (focus 8% 50%) |

Use `-960.webp` as `src` and a full `srcset` (480/720/960/1920).

**"PAST." underline:** inline SVG `/images/underlines/underline-03.svg` (orange, viewBox `-2 -2 669.04 44.75`), `position:absolute; left:-1%; top:calc(100% - .005em); width:102%; z-index:-1`.

### 6.2 Hello — "01 HELLO"
* `padding-block: 16vh 18vh`.
* Top grid (`row-gap:3.2em`): label col 1/4; statement col 1/10, `max-width:17ch`: "Most of my work starts with a pencil and ends somewhere you can touch." (64px, 4 lines).
* **Stage** (`margin-top:7vh`, full width minus padding, **480px tall** at 1920; 24em tablet; 36em mobile): a single continuous pencil line drawn left→right that becomes **a shop sign over a door → a can → a phone**. SVG `<path>` with `fill:none; stroke:url(#ink); stroke-width:1.4; round caps/joins`; vertical gradient ink stops `#a6a09b → mix(ink 70%) @.55 → #1c1917`. Mono tags "A SIGN OVER A DOOR", "A LABEL ON A CAN", "A SCREEN IN SOMEONE'S HAND" sit under each object (`opacity 0, translateY(.4em)` → visible when the pen passes). Phone screen polygon fills orange (`fill-opacity 0→1`, `.8s var(--e-smooth)`), and an orange dot (pen tip) rides the end of the line.
  * Build it as one SVG path (draw your own in Figma/Illustrator with the same three objects, slightly wobbly hand style), then animate `stroke-dashoffset` with ScrollTrigger `scrub` from `top 80%` to `bottom 40%`.
* Bottom grid (`margin-top:4vh; row-gap:1.4em`), col 7/13:
  * "I'm Moiséz. I design brand identities and the interfaces that carry them, then I make the files myself: print-ready, sign-ready, code-ready." — 36.8px, max 24ch
  * "If it has to look right at three metres and at three centimetres, that's my favourite kind of problem." — 23.2px muted, max 34ch

### 6.3 Work — "02 A FEW THINGS I'VE MADE" (sticky stacking cards)
```css
.home-work{--card-gap:1.2em; --card-top: calc(var(--home-header) + (var(--card-gap) - var(--home-header)) * var(--header-hidden,0)); padding-top:12vh; padding-bottom:18vh}
.home-work__head{margin-bottom:6vh}           /* label col 1/7 */
.home-stack{position:relative; padding-bottom:12vh}
.home-card{position:sticky; top:var(--card-top); display:flex; flex-direction:column;
  height:calc(100svh - 2 * var(--card-gap)); margin-inline:32px;
  border-top:1px solid var(--home-rule); background:#f5f5f4}
.home-card + .home-card{margin-top:22vh}
.home-card:nth-child(2){z-index:2} .home-card:nth-child(3){z-index:3}
.home-card__band{height:6.6em; display:grid; grid-template-columns:repeat(12,1fr); align-items:center}
.home-card__name{grid-column:1/7; font-size:64px…; white-space:nowrap; overflow:hidden; text-overflow:ellipsis}
.home-card__line{grid-column:7/13}
.home-card__image{flex:1; min-height:0; overflow:hidden; position:relative; background:#1c1917}
```
Cards (1856 × 1042 at 1920, image area 1856 × 935):

| # | Name | Line | Image | Tone | Link |
|---|---|---|---|---|---|
| 1 | Tribu | A tech brand that didn't want to look like tech. | `tribu/tribu-2` | `#3a1e12` | `/work/tribu/` |
| 2 | TSG Ferretería | A hardware store that wanted to look as solid as the tools it sells. | `tsg-ferreteria/tsg-billboard` | `#22318a` | `/work/tsg-ferreteria/` |
| 3 | 21 Movement Reset | A workplace wellness brand that gets people out of their chairs without shouting at them. *(mobile text: "A wellness brand that had to feel calm on an office wall and still read on a T-shirt tag.")* | `21-movement-reset/21-movement-banner` | `#36412a` | `/work/21-movement-reset/` |

**"See some of the stuff I've made →"** (`margin-top:4vh`, full width): 64px, `padding:.42em .3em .5em`, `border-block:1px solid var(--home-rule)`, flex `justify-content:space-between`. Hover: `::before` orange fill `scaleY(0)→none` (origin top → bottom), arrow `translateX(.12em)`.

### 6.4 Details — "03 THE BORING PART" (dark kerning playground)
* `background:#1c1917; color:#f5f5f4; padding-block:18vh; overflow:hidden`. Grid lines on this section use `rgba(245,245,244,.09)`.
* Top grid (align end): label col 1/4; "I sweat the" col 6/13 (64px).
* Word **"kerning"** at 464px, lh .78, ls -.055em, each letter an inline-block span (`cursor: ew-resize` when ready; hover/grabbed → orange).
  * Above each letter pair, an orange mono tag shows the pair's kerning value (default `0, 0, −100, 0, −250, 0`), with a 1px × 3.2em orange tick (`opacity:.6`) dropping toward the letters. Alternate tags sit one row higher on mobile.
  * Four guide hairlines (Ascender, x-height, Baseline, Descender) — `1px rgba(245,245,244,.22)`, labels at right in muted mono; animate `scaleX 0→1` from left with **60ms stagger** when the section is ready.
* Bottom grid (`margin-top: calc(var(--kern)*.2)`, align end):
  * col 1/6: muted mono "YOUR TURN. DRAG A LETTER." (appears `opacity 0→1, y .4em→0`), buttons "MESS IT UP" / "PUT IT BACK" (mono, 1px underline, `gap:1.2em`), and line-button **"SHOW ME THE WORKINGS"** (`border:1px solid; padding:.75em 1.05em`; hover: orange fill `scaleY` from top; on dark bg border orange).
  * col 8/13: "so you don't have to." (64px).
* Interaction: pointer-drag a letter horizontally (clamped −110…+420 units), letter springs (`{duration:.7,bounce:0}`), tag value updates live in tabular nums; arrow keys move focused letter; "Mess it up" randomizes all offsets; "Put it back" springs to 0. Message line updates (e.g. counts of pairs fixed).
* "Show me the workings" toggles a **system view** overlay: grid lines turn orange (`color-mix(#f54900 50%)`), hovering elements shows an inspector box with padding/dimension readouts. Optional for a visual clone.

### 6.5 Footer (revealed under the page)
* `.footer{position:relative; overflow:hidden}`; inner `.animated-footer{min-height:100svh; display:flex; flex-direction:column; background:#f5f5f4}`.
* **Parallax reveal:** `gsap.from(inner,{yPercent:-25, ease:"none", scrollTrigger:{trigger:footer, start:"clamp(top bottom)", end:"clamp(top top)", scrub:true}})` plus a `#201d1d` overlay whose opacity fades 1→0 during the same range.
* Top row (`padding: 6.1em 2em 0`, flex, items baseline, space-between): **"Let's talk →"** (64px/600, hover: arrow `translateX(.18em)` and orange hand underline `underline-02.svg` draws in 0.8s, out 0.32s), then links `info@moisez.com`, Instagram, LinkedIn, Behance, Dribbble (24px/600).
* Big statement (bottom-left, `padding-top:12.8vw; padding-bottom:1.4em`): "SAY HI." / "BRING THE IDEA." / "I'LL BRING THE PENCIL." (162px, lh .84, nowrap).
* **Falling badges (Matter.js)** — canvas layer `absolute bottom-0 inset-x-0`, square (`padding-top:100%`; 230% on mobile), `z-index:1`, pointer-events on canvas only. See §7.8.
* Base bar: mono 16px uppercase, 12-col grid, `padding:14.4px 32px 16px`: "© 2026 MOISÉZ. ALL RIGHTS RESERVED." (col 1/7) · "BACK TO THE TOP ↑" (col 10/13, right; smooth-scrolls to 0 with Lenis, duration .62).
* Mobile: top row becomes a 2-col grid (Let's talk full width, email full width, socials 2×2), base bar stacks.

---

## 7. Animations (implementation notes)

### 7.1 Smooth scroll — Lenis + GSAP ticker
```tsx
"use client";
import Lenis from "lenis"; import { useEffect } from "react"; import { gsap, ScrollTrigger } from "@/lib/gsap";
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ lerp: 0.165, wheelMultiplier: 1.25 });
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(raf); gsap.ticker.lagSmoothing(0);
    (window as any).lenis = lenis;
    return () => { gsap.ticker.remove(raf); lenis.destroy(); };
  }, []);
  return <>{children}</>;
}
```
Also: `history.scrollRestoration = "manual"`; tab title switches to **"I'll wait."** when the tab is hidden and restores on return.

### 7.2 First-visit intro (bouncing ball)
`html[data-intro]` only on first session visit (`sessionStorage`). Fixed layer of **14 orange columns** (`#f54900`, 2px right border `rgba(28,25,23,.1)`) covers the screen. A black badge (`/images/shapes/black_big_shape.svg`, size = `vw / 12.5` desktop, `/9` tablet, `/6` mobile) with a soft radial shadow bounces left→right across the screen (gravity 5, bounciness .5–.66, ≥4 bounces, squash spring `{.34s, bounce .32}`). Each column **lifts away** (`yPercent:-100`, spring `{.62s}`) the moment the ball passes over it, and the hero elements behind that column start their reveal then. Any click/key/wheel skips: remaining columns lift with a 0.022s step. The same ball later drops into the footer physics.

### 7.3 Hero entrance (when no intro)
```ts
const r = spring(tokens.reveal), s = spring(tokens.smooth);
gsap.set(words, { yPercent: 108 });
gsap.set(slots, { clipPath: "inset(0% 100% 0% 0%)" });
gsap.set([lead, cue], { opacity: 0, y: "1em" }); gsap.set(cueLine, { scaleY: 0 });
gsap.timeline({ delay: .08 })
  .to(words, { yPercent: 0, stagger: .035, ...r }, 0)
  .to(slots, { clipPath: "inset(0% 0% 0% 0%)", stagger: .06, ...r }, .15)
  .add(() => underline.draw({ duration: 1.1 }), .42)
  .to([lead, cue], { opacity: 1, y: 0, ...s }, .5)
  .to(cueLine, { scaleY: 1, ...r }, .7);
```
CSS fallback: elements start hidden and a `home-show` keyframe force-shows them after 3s if JS fails.

### 7.4 Hero slot slideshow
Every **1100ms** advance one slot (round-robin across the three slots): next layer gets `z-index:2`, current `1`, others `0`; animate next layer `clipPath: inset(100% 0 0 0) → inset(0 0 0 0)` (wipe up, `smooth` spring). Pause while any slot is hovered/focused or the hero is off-screen (IntersectionObserver). Slot `href`/hover tag update to the visible layer's project.

### 7.5 Hand-drawn underline draw
Underline SVGs are filled outline shapes. Draw by animating a mask: put a stroked path (same shape, thick stroke) inside `<mask>`, animate its `stroke-dashoffset` from length → 0. Duration 1.1s for "PAST.", 0.8s in / 0.32s out on hover links.

### 7.6 Scroll reveals
* `[data-reveal]` statements/paragraphs: from `y: 1.2em, opacity: 0` → `0, 1`, trigger `top 88%`, `reveal` spring.
* `[data-reveal-lines]`: split into words wrapped in masks, `yPercent:105 → 0`, stagger .018, delay .1.
* Labels' hairlines: `scaleX 0→1` origin left.

### 7.7 Work cards
On first intersect:
```ts
gsap.set(image, { clipPath: "inset(100% 0% 0% 0%)" }); gsap.set(img, { scale: 1.08 });
gsap.set(texts, { clipPath: "inset(0% 0% 100% 0%)", y: "0.5em" });
// in view:
const h = spring(tokens.hero);
gsap.to(image, { clipPath: "inset(0% 0% 0% 0%)", clearProps: "clipPath", ...h });
gsap.to(img, { scale: 1, ...h });
gsap.to(texts, { clipPath: "inset(-30% -5% -30% -5%)", y: 0, ...h, stagger: .05 });
```
Hover (fine pointers): image `scale 1.03` over `.8s var(--e-smooth)`, plus the cursor hover tag. Stacking is pure CSS `position: sticky`.

### 7.8 Footer physics (Matter.js)
```ts
const W = el.clientWidth + 2, H = el.clientHeight + 2, mobile = innerWidth <= 767, tablet = innerWidth <= 991;
const COUNT = mobile ? 12 : 15;
const SIZE = W / (mobile ? 6 : tablet ? 9 : 12.5);    // 153.6px @1920
const SCALE = SIZE / 256;                              // badge SVGs are 256×256
engine.world.gravity.y = 1.1;
// body: Bodies.rectangle(x, SIZE, SIZE, SIZE, { chamfer:{radius:SIZE/2}, restitution:.65, frictionAir:.002,
//        render:{ sprite:{ texture: shapes[i % 3], xScale: SCALE, yScale: SCALE } } })
// shapes = orange_big_shape.svg, black_big_shape.svg, paper_big_shape.svg
// walls: static rectangles on 4 sides; each .ready_heading line is also a static invisible rectangle (badges land ON the text)
// spawn one every 100ms at random x in [SIZE/2, W-SIZE/2]
// MouseConstraint (stiffness .2) for drag/throw; remove wheel listeners so page still scrolls
// mobile: DeviceOrientation tilt changes gravity (iOS asks permission on tap)
// run only while the footer is in view (IntersectionObserver ≥ 0.2); rebuild on width change
```
Lazy-load Matter only when the footer is near (`dynamic import`).

### 7.9 Page transitions (optional, for multi-page)
14 vertical columns (`<i>`) wipe in with `clip-path: inset(0 0 100%) → inset(0)` (stagger outward from the clicked column, tinted with the destination project's tone), then wipe out on the new page. In Next.js, implement with a client `TransitionLink` that plays the timeline, then `router.push`.

### 7.10 Micro-interactions
* Underline links (`info@`, socials): `::before` 0.1em bar, `scaleX(0)` origin right → hover `scaleX(1)` origin left, `.735s cubic-bezier(.625,.05,0,1)`.
* Line button: fill `scaleY 0→1` (origin top→bottom on hover), border/text color transition `.8s var(--e-smooth)`.
* Arrows: `translateX(.12–.18em)` on hover.
* Respect `prefers-reduced-motion`: disable Lenis, show everything, no physics.

---

## 8. Responsive behavior

| Breakpoint | Changes |
|---|---|
| **≥ 992px** (desktop) | As described. Header 72px with location + status. Hero slots float inside the headline lines. Hero size is viewport-height-driven. |
| **992+ portrait** | Hero not full-height: `padding-block: calc(header + 9vh) 12vh`, sub `margin-top:6vh`. |
| **768–991** (tablet, 834 ideal) | Header 60px, only logo + MENU. `--home-statement 3.4em`, `--home-body-l 1.8em`. Hero lines become `position:static` → the three slots form **one row of three equal images (4 cols each, ≈257×320 at 834) directly under the headline**, with 3px sand borders between. Cue col 4/7, lead col 6/13. Hello stage 24em tall, text col 6/13. Card line col 8/13. Kerning word 18.5em. Footer heading 7.5em. Grain opacity .2. |
| **≤ 767** (mobile, 550/390 ideal) | 6 columns. Hero title `calc(5.92 * col / 3.66)` (≈ 74px at 390), all lines left-aligned (no indent), "WALK" / "PAST." on separate lines; slots = row of three 2-col images (≈109×164 at 390) under the title; lead full width, cue below it. Hello: everything full width, stage 36em. Cards: band 3.6em, name full width, description moves **below** the image (`.home-card__line--below`), `margin-top:20vh`. Details: kerning 5.6em, statements stack ("so you don't have to." directly under the word), buttons below. Footer: 2-col link grid, canvas `padding-top:230%`, headings wrap, 12 badges. Menu: 6 cols. Transition/intro columns reduced to 8. |
| **≤ 700px tall** | Hero tighter padding (`header+2vh / 3vh`). |

Test at 1920×1080, 1440×900, 1280×800, 834×1194, 768×1024, 390×844, 360×740.

---

## 9. SEO / meta
```ts
export const metadata = {
  title: "Moiséz | Brand & Web Designer",
  description: "Brand identities, websites and interfaces you can hold, scroll and walk past. Designed and built by Moiséz, a designer and front-end developer in Montevideo.",
  openGraph: { images: [{ url: "/images/og.jpg", width: 1200, height: 630 }], siteName: "Moiséz", locale: "en_US", type: "website" },
  twitter: { card: "summary_large_image" },
  themeColor: "#f5f5f4", icons: { apple: "/images/apple-touch-icon.png" },
};
```

---

## 10. Asset map (in the zip)

```
public/images/
  moisez_logo.svg            header logo
  og.jpg                     social card
  noise_1noise.avif          grain texture
  apple-touch-icon.png
  shapes/  orange_big_shape.svg  black_big_shape.svg  paper_big_shape.svg   (256×256 badges: circle + asterisk)
  underlines/ underline-01,02,03,04,07,10.svg   (03 = hero "PAST.", 02 = "Let's talk", 10/02/07/01 = menu)
  work/tribu/            tribu-2, tribu-4, t-shirts-v4            (-480/-720/-960/-1920.webp)
  work/tsg-ferreteria/   tsg-bag, tsg-billboard, tsg-mobile, tsg-truck
  work/21-movement-reset/ 21-movement-banner, 21-movement-business-card
  work/footy/            footy-01
  work/inzone/           inzone-07
site.webmanifest
```

Use `next/image` with `sizes="(max-width:767px) 100vw, 100vw"` for cards and `sizes="(max-width:767px) 33vw, 16vw"` for hero slots, or plain `<img srcset>` to keep the exact original crops.

---

## 11. Build order
1. Tokens, fonts, fluid scale, grid lines, grain → check the empty page against the original at 1920.
2. Header + menu.
3. Hero (static first, then entrance + slideshow).
4. Hello (text, then the SVG line drawing).
5. Sticky work cards + reveals.
6. Kerning section (static → drag → guides/tags).
7. Footer + parallax + Matter.js.
8. Intro, progressive blur, hover tag, scroll meter, transitions.
9. Responsive pass at every width in §8; reduced-motion pass.

> Note: this is a study/clone spec. The project images, copy and brand belong to Moiséz — replace them before publishing anything publicly.
