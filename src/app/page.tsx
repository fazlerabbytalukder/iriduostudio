import { Hero } from "@/components/home/Hero";
import { Hello } from "@/components/home/Hello";
import { Work } from "@/components/home/Work";
import { Stack } from "@/components/home/Stack";
import { Details } from "@/components/home/Details";
import { Faq } from "@/components/home/Faq";
import { Footer } from "@/components/footer/Footer";

export default function Home() {
  return (
    <div className="home" id="top">
      <main className="page-main" id="main">
        <Hero />
        <Hello />
        <Work />
        <Faq />
        <Stack />
        <Details />
      </main>
      <Footer />
    </div>
  );
}
