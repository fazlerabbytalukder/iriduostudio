"use client";
import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import { reducedMotion } from "@/lib/motion";
import { Label, useReveals } from "@/components/ui/Reveal";

/** Brand icons from Simple Icons (CC0), stored in /public/images/stack/<icon>.svg. `c` = brand colour (hover glow). */
type Tool = { name: string; icon: string; c: string; area: string };
const t = (area: string) => (name: string, icon: string, c: string): Tool => ({ name, icon, c, area });
const mob = t("Mobile"), back = t("Backend"), des = t("Design"), ops = t("Release"), grow = t("Growth");

/** Edit freely: each array is one marquee row. */
const ROWS: Tool[][] = [
  [mob("Swift / SwiftUI", "swift", "#F05138"), mob("Kotlin", "kotlin", "#7F52FF"), mob("Jetpack Compose", "jetpackcompose", "#4285F4"), mob("Flutter", "flutter", "#02569B"), mob("React Native", "react", "#61DAFB"), des("Figma", "figma", "#F24E1E"), des("LottieFiles", "lottiefiles", "#00DDB3"), des("Rive", "rive", "#1D1D1D")],
  [back("Node.js", "nodedotjs", "#5FA04E"), back("Firebase", "firebase", "#DD2C00"), back("Supabase", "supabase", "#3FCF8E"), back("PostgreSQL", "postgresql", "#4169E1"), back("GraphQL", "graphql", "#E10098"), ops("Google Cloud", "googlecloud", "#4285F4"), ops("Docker", "docker", "#2496ED")],
  [ops("Fastlane", "fastlane", "#00C200"), ops("GitHub Actions", "githubactions", "#2088FF"), grow("Sentry", "sentry", "#362D59"), grow("Mixpanel", "mixpanel", "#7856FF"), grow("RevenueCat", "revenuecat", "#F2545B"), grow("App Store", "appstore", "#0D96F6"), grow("Google Play", "googleplay", "#414141")],
];
const COUNT = ROWS.flat().length;

function Pill({ tool }: { tool: Tool }) {
  return (
    <li className="stack-pill" style={{ ["--c" as string]: tool.c }}>
      <span className="stack-pill__icon"><img src={`/images/stack/${tool.icon}.svg`} alt="" width={22} height={22} loading="lazy" decoding="async" /></span>
      <span className="stack-pill__name">{tool.name}</span>
      <span className="stack-pill__area">{tool.area}</span>
    </li>
  );
}

export function Stack() {
  const ref = useRef<HTMLElement>(null);
  useReveals(ref);

  // scroll-linked drift: rows slide in opposite directions while the section passes through the viewport
  useEffect(() => {
    if (reducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".stack-row__drift").forEach((el, i) => {
        const dir = i % 2 ? 1 : -1;
        gsap.fromTo(el, { xPercent: -6 * dir }, { xPercent: 6 * dir, ease: "none", scrollTrigger: { trigger: ref.current, start: "top bottom", end: "bottom top", scrub: 0.6 } });
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <section className="home-section home-stack-sec" id="stack" ref={ref} aria-label="Our tech stack">
      <div className="home-grid home-stack-sec__top">
        <Label n="04">Our tech stack</Label>
        <h2 className="home-statement home-stack-sec__title" data-reveal>Proven tools for apps that keep working after launch.</h2>
        <p className="home-stack-sec__aside" data-reveal>
          <span className="home-stack-sec__count">{COUNT}+</span>
          <span>tools across mobile, backend, design, release and growth. We pick the stack around your product, not the other way round.</span>
        </p>
      </div>

      <p className="stack-sr">Tools we use: {ROWS.flat().map((x) => x.name).join(", ")}.</p>
      <div className="stack-marquee">
        {ROWS.map((row, i) => (
          <div className={`stack-row${i % 2 ? " stack-row--rev" : ""}`} key={i} style={{ ["--dur" as string]: `${38 + i * 6}s` }} aria-hidden>
            <div className="stack-row__drift">
              <div className="stack-row__track">
                {[0, 1, 2, 3].map((copy) => (
                  <ul className="stack-row__set" key={copy}>
                    {row.map((tool) => <Pill tool={tool} key={tool.name} />)}
                  </ul>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
