"use client";

import { useEffect, useRef } from "react";

export default function HeroParallax() {
  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const bg = bgRef.current;
    const overlay = overlayRef.current;
    const text = textRef.current;
    if (!section || !bg || !overlay || !text) return;

    let gsap: typeof import("gsap") | null = null;
    let ScrollTrigger: any = null;

    let ctx: gsap.Context | null = null;
    let abort = false;

    async function init() {
      if (abort) return;
      const mod = await import("gsap");
      const gsap = mod.default;
      const st = await import("gsap/ScrollTrigger");
      const ScrollTrigger = st.ScrollTrigger;
      gsap.registerPlugin(ScrollTrigger);
      if (abort) return;

      ctx = gsap.context(() => {
        gsap.fromTo(
          overlay,
          { opacity: 1 },
          { opacity: 0.25, duration: 1.5, ease: "power2.out" },
        );

        gsap.fromTo(
          text,
          { y: 60, opacity: 0 },
          { y: 0, opacity: 1, duration: 1.2, ease: "power3.out", delay: 0.3 },
        );

        ScrollTrigger.create({
          trigger: section,
          start: "top bottom",
          end: "bottom top",
          onUpdate: (self: { progress: number }) => {
            gsap.set(bg, { y: self.progress * 80 - 40 });
          },
        });
      }, section);

      const handleMouse = (e: MouseEvent) => {
        if (abort) return;
        const mod = gsap;
        const rect = section.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        mod.to(bg, {
          x: x * 20,
          y: y * 10,
          rotationX: -y * 4,
          rotationY: x * 4,
          duration: 1.2,
          ease: "power2.out",
          transformPerspective: 1200,
        });
      };

      section.addEventListener("mousemove", handleMouse);
      const mouseLeave = () => {
        if (abort) return;
        gsap.to(bg, {
          x: 0,
          y: 0,
          rotationX: 0,
          rotationY: 0,
          duration: 1.5,
          ease: "elastic.out(1, 0.4)",
        });
      };
      section.addEventListener("mouseleave", mouseLeave);
    }

    init();

    return () => {
      abort = true;
      ctx?.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="relative h-[70vh] min-h-[500px] overflow-hidden bg-zinc-900 rounded-2xl mx-6"
      style={{ perspective: "1200px" }}
    >
      <div
        ref={bgRef}
        className="absolute inset-[-40px] bg-cover bg-center"
        style={{
          backgroundImage: "url(/tracking-bg.webp)",
          willChange: "transform",
        }}
      />

      <div
        ref={overlayRef}
        className="absolute inset-0 bg-gradient-to-t from-zinc-900/80 via-zinc-900/40 to-transparent"
      />

      <div className="relative z-10 flex h-full items-center justify-center px-6">
        <div ref={textRef}>
          <p className="text-zinc-400 text-sm tracking-widest uppercase text-center mb-3">
            FleetFlow
          </p>
          <h2 className="text-white text-4xl md:text-6xl font-bold text-center leading-tight">
            Seguridad vial
            <br />
            <span className="text-[#e07a1a]">en cada kilómetro</span>
          </h2>
        </div>
      </div>
    </section>
  );
}
