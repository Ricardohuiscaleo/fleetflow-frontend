"use client";

import { useEffect, useRef } from "react";

export default function HeroParallax() {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const bg = bgRef.current;
    const text = textRef.current;
    if (!section || !bg || !text) return;

    let abort = false;

    async function init() {
      if (abort) return;
      const mod = await import("gsap");
      const gsap = mod.default;
      const st = await import("gsap/ScrollTrigger");
      const ScrollTrigger = st.ScrollTrigger;
      gsap.registerPlugin(ScrollTrigger);
      if (abort) return;

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top 85%",
          toggleActions: "play none none none",
        },
      });

      tl.fromTo(
        bg,
        { rotation: -3, scale: 1.15, filter: "blur(8px)" },
        {
          rotation: 0,
          scale: 1,
          filter: "blur(0px)",
          duration: 1.4,
          ease: "power3.out",
        },
      );

      tl.fromTo(
        text,
        { y: 50, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.9, ease: "power2.out" },
        "-=0.6",
      );

      ScrollTrigger.create({
        trigger: section,
        start: "top bottom",
        end: "bottom top",
        onUpdate: (self) => {
          gsap.set(bg, { y: self.progress * 300 - 150 });
        },
      });
    }

    init();
    return () => { abort = true; };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative h-[75vh] min-h-[520px] overflow-hidden bg-zinc-900 w-full"
      style={{ perspective: "1200px" }}
    >
      <div
        ref={bgRef}
        className="absolute inset-[-60px] bg-cover bg-center will-change-transform"
        style={{ backgroundImage: "url(/tracking-bg.webp)" }}
      />

      <div className="absolute inset-0 bg-gradient-to-t from-zinc-900/90 via-zinc-900/30 to-zinc-900/10" />

      <div className="relative z-10 flex h-full items-center justify-center px-6">
        <div ref={textRef} className="text-center">
          <p className="text-zinc-500 text-xs tracking-[0.25em] uppercase mb-4 font-mono">
            FleetFlow
          </p>
          <h2 className="text-white text-5xl md:text-7xl font-bold leading-[1.1] tracking-tight">
            Seguridad vial
            <br />
            <span className="text-[#e07a1a]">en cada kilómetro</span>
          </h2>
          <p className="text-zinc-400 mt-6 max-w-md mx-auto text-base">
            Monitoreo en tiempo real, alertas inteligentes y control total de tu flota.
          </p>
        </div>
      </div>
    </section>
  );
}
