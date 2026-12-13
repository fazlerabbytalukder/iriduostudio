import type { Metadata, Viewport } from "next";
import { Inter_Tight, Source_Code_Pro } from "next/font/google";
import "./globals.css";
import { SmoothScroll } from "@/components/chrome/SmoothScroll";
import { Grain, GridLines, ChromeEdges } from "@/components/chrome/Layers";
import { ProgressiveBlur } from "@/components/chrome/ProgressiveBlur";
import { ScrollMeter } from "@/components/chrome/ScrollMeter";
import { HoverTag } from "@/components/chrome/HoverTag";
import { Mascot } from "@/components/chrome/Mascot";
import { Intro } from "@/components/chrome/Intro";
import { Header } from "@/components/header/Header";
import { BottomNav } from "@/components/chrome/BottomNav";

// Saans (commercial) → Inter Tight substitute. Office Code Pro → Source Code Pro (its parent family).
// Drop licensed files into /public/fonts and swap these for next/font/local (see spec §2.2).
const saans = Inter_Tight({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700"], style: ["normal", "italic"], variable: "--font-saans", display: "swap" });
const office = Source_Code_Pro({ subsets: ["latin"], weight: ["400"], variable: "--font-office", display: "swap" });

export const metadata: Metadata = {
  // absolute base for social preview images (og.jpg); change if the site lives on another domain
  metadataBase: new URL("https://iriduostudio.com"),
  title: "IRIDUO Studio | Mobile App Design & Development",
  description:
    "We design, build and launch mobile apps for iOS and Android, from our own products on Google Play and the App Store to custom apps for businesses.",
  openGraph: { images: [{ url: "/images/og.jpg?v=2", width: 1200, height: 630, alt: "IRIDUO Studio: Ideas. Built. Launched." }], siteName: "IRIDUO Studio", locale: "en_US", type: "website" },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/images/logo.png", apple: "/images/logo.png" },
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
        <Mascot />
        <BottomNav />
        <HoverTag />
        <ChromeEdges />
      </body>
    </html>
  );
}
