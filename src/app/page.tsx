import { Hero } from "@/components/home/Hero";
import { Hello } from "@/components/home/Hello";
import { Work } from "@/components/home/Work";
import { Stack } from "@/components/home/Stack";
import { Details } from "@/components/home/Details";
import { Footer } from "@/components/footer/Footer";

export default function Home() {
  return (
    <div className="home" id="top">
      <main className="page-main" id="main">
        <Hero />
        <Hello />
        <Work />
        <Stack />
        <Details />
      </main>
      <Footer />
    </div>
  );
}
