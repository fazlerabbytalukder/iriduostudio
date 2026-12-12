import type { Metadata, Viewport } from "next";
import { Inter_Tight, Source_Code_Pro } from "next/font/google";
import "./globals.css";
import { SmoothScroll } from "@/components/chrome/SmoothScroll";
import { Grain, GridLines, ChromeEdges } from "@/components/chrome/Layers";
import { ProgressiveBlur } from "@/components/chrome/ProgressiveBlur";
import { ScrollMeter } from "@/components/chrome/ScrollMeter";
import { HoverTag } from "@/components/chrome/HoverTag";
import { Intro } from "@/components/chrome/Intro";
import { Header } from "@/components/header/Header";

// Saans (commercial) → Inter Tight substitute. Office Code Pro → Source Code Pro (its parent family).
// Drop licensed files into /public/fonts and swap these for next/font/local (see spec §2.2).
const saans = Inter_Tight({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700"], style: ["normal", "italic"], variable: "--font-saans", display: "swap" });
const office = Source_Code_Pro({ subsets: ["latin"], weight: ["400"], variable: "--font-office", display: "swap" });

export const metadata: Metadata = {
  title: "Moiséz | Brand & Web Designer",
  description:
    "Brand identities, websites and interfaces you can hold, scroll and walk past. Designed and built by Moiséz, a designer and front-end developer in Montevideo.",
  openGraph: { images: [{ url: "/images/og.jpg", width: 1200, height: 630 }], siteName: "Moiséz", locale: "en_US", type: "website" },
  twitter: { card: "summary_large_image" },
  icons: { apple: "/images/apple-touch-icon.png" },
  manifest: "/site.webmanifest",
};
export const viewport: Viewport = { themeColor: "#f5f5f4" };

const introScript = `try{if(!sessionStorage.getItem('mz-intro')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.setAttribute('data-intro','')}}catch(e){}history.scrollRestoration='manual';`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${saans.variable} ${office.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body suppressHydrationWarning>
        <a href="#main" className="skip-link">Skip to content</a>
        <SmoothScroll />
        <Intro />
        <Header />
        {children}
        <GridLines />
        <Grain />
        <ProgressiveBlur />
        <ScrollMeter />
        <HoverTag />
        <ChromeEdges />
      </body>
    </html>
  );
}
