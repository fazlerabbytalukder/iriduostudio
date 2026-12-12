export type Shot = { project: string; dir: string; file: string; tone: string; href: string; focus?: string };

export const PROJECTS = {
  tribu: { name: "Tribu", dir: "tribu", tone: "#3a1e12", href: "/work/tribu/" },
  tsg: { name: "TSG Ferretería", dir: "tsg-ferreteria", tone: "#22318a", href: "/work/tsg-ferreteria/" },
  m21: { name: "21 Movement Reset", dir: "21-movement-reset", tone: "#36412a", href: "/work/21-movement-reset/" },
  footy: { name: "Footy", dir: "footy", tone: "#0f4c33", href: "/work/footy/" },
  inzone: { name: "InZone", dir: "inzone", tone: "#33275f", href: "/work/inzone/" },
} as const;
type Key = keyof typeof PROJECTS;
const shot = (k: Key, file: string, focus?: string): Shot => ({ project: PROJECTS[k].name, dir: PROJECTS[k].dir, file, tone: PROJECTS[k].tone, href: PROJECTS[k].href, focus });

export const SLOTS: { key: string; at: number; layers: Shot[] }[] = [
  { key: "print", at: 6, layers: [shot("tsg", "tsg-bag"), shot("m21", "21-movement-business-card", "27% 50%"), shot("tribu", "t-shirts-v4")] },
  { key: "screen", at: 0, layers: [shot("tribu", "tribu-2"), shot("footy", "footy-01", "22% 50%"), shot("inzone", "inzone-07"), shot("tsg", "tsg-mobile")] },
  { key: "space", at: 10, layers: [shot("tsg", "tsg-truck"), shot("m21", "21-movement-banner"), shot("tribu", "tribu-4", "8% 50%")] },
];

export const CARDS: (Shot & { line: string; lineMobile?: string })[] = [
  { ...shot("tribu", "tribu-2"), line: "A tech brand that didn't want to look like tech." },
  { ...shot("tsg", "tsg-billboard"), line: "A hardware store that wanted to look as solid as the tools it sells." },
  {
    ...shot("m21", "21-movement-banner"),
    line: "A workplace wellness brand that gets people out of their chairs without shouting at them.",
    lineMobile: "A wellness brand that had to feel calm on an office wall and still read on a T-shirt tag.",
  },
];

export const src = (s: Shot, w = 960) => `/images/work/${s.dir}/${s.file}-${w}.webp`;
export const srcSet = (s: Shot) => [480, 720, 960, 1920].map((w) => `${src(s, w)} ${w}w`).join(", ");
