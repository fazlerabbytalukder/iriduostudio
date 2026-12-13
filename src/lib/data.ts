/** `screen`: an app screenshot shown inside a phone mockup. `art`: a full-bleed illustration (SVG) instead of a photo. */
export type Shot = { project: string; dir: string; file: string; tone: string; href: string; focus?: string; screen?: string; art?: string };

export const PROJECTS = {
  duosy: { name: "Duosy", dir: "duosy", tone: "#2a1140", href: "#work" },
  duplix: { name: "Duplix", dir: "duplix", tone: "#14154a", href: "#work" },
  custom: { name: "Custom apps", dir: "custom", tone: "#0b2460", href: "#contact" },
  tribu: { name: "Tribu", dir: "tribu", tone: "#3a1e12", href: "/work/tribu/" },
  tsg: { name: "TSG Ferretería", dir: "tsg-ferreteria", tone: "#22318a", href: "/work/tsg-ferreteria/" },
  m21: { name: "21 Movement Reset", dir: "21-movement-reset", tone: "#36412a", href: "/work/21-movement-reset/" },
  footy: { name: "Footy", dir: "footy", tone: "#0f4c33", href: "/work/footy/" },
  inzone: { name: "InZone", dir: "inzone", tone: "#33275f", href: "/work/inzone/" },
} as const;
type Key = keyof typeof PROJECTS;
const shot = (k: Key, file: string, focus?: string): Shot => ({ project: PROJECTS[k].name, dir: PROJECTS[k].dir, file, tone: PROJECTS[k].tone, href: PROJECTS[k].href, focus });

/** App screen in a phone mockup, centred on a coloured backdrop. */
const app = (project: string, dir: string, name: string, tone: string): Shot => ({ project, dir, file: `${dir}-${name}`, tone, href: "#work", screen: `/images/work/${dir}/${dir}-${name}.webp` });
/** Full-bleed concept illustration (fills the whole box). */
const art = (name: string, tone: string): Shot => ({ project: "Custom apps", dir: "custom", file: `custom-${name}`, tone, href: "#contact", art: `/images/work/custom/custom-${name}.svg` });

/** Hero boxes: one app per box (our products, then custom client work). */
export const SLOTS: { key: string; at: number; layers: Shot[] }[] = [
  { key: "duosy", at: 6, layers: [app("Duosy", "duosy", "splash", "#ffb3d9"), app("Duosy", "duosy", "home", "#c9b8ff"), app("Duosy", "duosy", "together", "#ffd6e7"), app("Duosy", "duosy", "goodnight", "#7c5cff"), app("Duosy", "duosy", "memories", "#ffd36e")] },
  { key: "duplix", at: 0, layers: [app("Duplix", "duplix", "onboarding", "#c9c5ff"), app("Duplix", "duplix", "addclone", "#4f45ea"), app("Duplix", "duplix", "storage", "#dcdafc"), app("Duplix", "duplix", "applock", "#968fff")] },
  { key: "custom", at: 10, layers: [art("idea", "#15141b"), art("build", "#4081f9"), art("launch", "#00d8fc")] },
];

export const CARDS: (Shot & { line: string; lineMobile?: string })[] = [
  { ...shot("duosy", "duosy-banner"), line: "A couple & bestie widget app that keeps two people close, one tiny ritual a day." },
  { ...shot("duplix", "duplix-banner"), line: "An app cloner that runs two accounts side by side, with a lock on every copy." },
  { ...shot("custom", "custom-banner"), line: "Your idea, built for iOS and Android: from first sketch to live on both stores." },
];

export const src = (s: Shot, w = 960) => `/images/work/${s.dir}/${s.file}-${w}.webp`;
export const srcSet = (s: Shot) => [480, 720, 960, 1920].map((w) => `${src(s, w)} ${w}w`).join(", ");
