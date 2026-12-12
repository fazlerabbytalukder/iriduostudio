"use client";
import { useRef } from "react";
import { Label, useReveals } from "@/components/ui/Reveal";
import { HelloLine } from "./HelloLine";
import { BRAND } from "@/lib/brand";

export function Hello() {
  const ref = useRef<HTMLElement>(null);
  useReveals(ref);
  return (
    <section className="home-section home-hello" id="hello" ref={ref} aria-label="Hello">
      <div className="home-grid home-hello__top">
        <Label n="01">Hello</Label>
        <h2 className="home-statement" data-reveal>
          Most of my work starts <br className="br-d" />with a pencil and <br className="br-d" />ends somewhere you <br className="br-d" />can touch.
        </h2>
      </div>
      <HelloLine />
      <div className="home-grid home-hello__bottom">
        <p className="home-hello__text" data-reveal>
          This is {BRAND}. I design brand identities and the interfaces that carry them, then I make the files myself: print-ready, sign-ready, code-ready.
        </p>
        <p className="home-hello__muted" data-reveal>
          If it has to look right at three metres and at three centimetres, that&apos;s my favourite kind of problem.
        </p>
      </div>
    </section>
  );
}
