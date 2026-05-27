"use client";

import { useEffect, useRef } from "react";
import { Truck, Link2, MessageCircle, ShieldCheck } from "lucide-react";

const CARDS = [
  {
    icon: Link2,
    title: "Tracking Code Público",
    desc: "Genera enlaces de seguimiento únicos para cada orden. Tus clientes podrán visualizar el avance de su entrega en un mapa interactivo desde el navegador de su celular, sin necesidad de registrarse ni descargar aplicaciones.",
  },
  {
    icon: MessageCircle,
    title: "Notificaciones Proactivas",
    desc: "Mantén a tus clientes siempre informados. Configura actualizaciones automáticas por SMS, WhatsApp o Correo Electrónico cuando el paquete sale de bodega, está próximo a llegar o ha sido entregado.",
  },
  {
    icon: ShieldCheck,
    title: "Prueba de Entrega Digital (POD)",
    desc: "Cierra el ciclo de logística con total seguridad. Tus conductores pueden recopilar firmas digitales en pantalla, fotografías del paquete entregado y guardar las coordenadas GPS exactas como respaldo del servicio.",
  },
];

export default function TrackingShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  const windowRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const img = imgRef.current;
    const cards = cardsRef.current;
    const win = windowRef.current;
    const progress = progressRef.current;
    const status = statusRef.current;
    if (!section || !img || !cards || !win || !progress || !status) return;

    let abort = false;

    async function init() {
      if (abort) return;
      const mod = await import("gsap");
      const gsap = mod.default;
      const st = await import("gsap/ScrollTrigger");
      const ScrollTrigger = st.ScrollTrigger;
      gsap.registerPlugin(ScrollTrigger);
      if (abort) return;

      gsap.fromTo(
        img,
        { yPercent: -10 },
        {
          yPercent: 10,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      );

      gsap.from(win, {
        scrollTrigger: {
          trigger: section,
          start: "top 80%",
          toggleActions: "play none none reverse",
        },
        y: 30,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
      });

      gsap.fromTo(
        progress,
        { width: "0%" },
        {
          width: "100%",
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top 25%",
            endTrigger: cards?.querySelector(".gsap-pod"),
            end: "top 70%",
            scrub: 0.5,
          },
        },
      );

      ScrollTrigger.create({
        trigger: section,
        start: "top 25%",
        endTrigger: cards?.querySelector(".gsap-pod"),
        end: "top 70%",
        scrub: 0.5,
        onUpdate: (self) => {
          if (!status || !progress) return;
          if (self.progress >= 0.99) {
            status.textContent = "ENTREGADO";
            status.className = "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 text-[10px] font-bold px-2 py-1 rounded";
          } else {
            status.textContent = "EN CAMINO";
            status.className = "bg-[#a37f2d]/10 text-[#a37f2d] border border-[#a37f2d]/20 text-[10px] font-bold px-2 py-1 rounded";
          }
        },
      });

      if (!cards) return;
      const cardEls = cards.querySelectorAll<HTMLElement>(".gsap-card-showcase");
      cardEls.forEach((card, i) => {
        gsap.from(card, {
          scrollTrigger: {
            trigger: card,
            start: "top 85%",
            toggleActions: "play none none reverse",
          },
          y: 40,
          opacity: 0,
          duration: 0.8,
          ease: "power3.out",
          delay: i === 0 ? 0.2 : 0,
        });
      });
    }

    init();
    return () => { abort = true; };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 border-t border-black/5"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
        <div className="lg:col-span-5 relative">
          <div className="lg:sticky lg:top-32 lg:h-[70vh] w-full flex flex-col justify-center">
            <div
              ref={windowRef}
              className="w-full h-[500px] lg:h-[600px] rounded-2xl overflow-hidden relative shadow-2xl border border-black/10 bg-white"
            >
              <img
                ref={imgRef}
                src="/tracking-bg.webp"
                alt="Dashboard de Seguimiento"
                className="absolute top-[-20%] left-0 w-full h-[140%] object-cover will-change-transform opacity-95"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#f5f4ef]/90 via-transparent to-transparent" />

              <div className="absolute top-6 left-6 z-10 bg-white/90 backdrop-blur-md px-4 py-2 rounded-full flex items-center gap-2 border border-black/5 shadow-lg">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#a37f2d] opacity-75" />
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-[#a37f2d]" />
                </span>
                <span className="text-xs font-bold text-gray-800 uppercase tracking-wide">
                  Tracking Activo
                </span>
              </div>

              <div className="absolute bottom-6 left-6 right-6 z-10 bg-white/90 backdrop-blur-md p-5 rounded-xl border border-black/5 shadow-lg">
                <div className="flex justify-between items-center mb-3">
                  <div className="flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-[#a37f2d]"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
                    <h3 className="text-sm font-bold text-gray-900">Orden #FF-8924</h3>
                  </div>
                  <span ref={statusRef} className="bg-[#a37f2d]/10 text-[#a37f2d] border border-[#a37f2d]/20 text-[10px] font-bold px-2 py-1 rounded">EN CAMINO</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-1.5 mb-2 overflow-hidden">
                  <div ref={progressRef} className="bg-[#a37f2d] h-1.5 rounded-full w-0 relative">
                    <div className="absolute inset-0 bg-white/30 animate-pulse" />
                  </div>
                </div>
                <div className="flex justify-between text-xs text-zinc-500 font-medium">
                  <span>Origen: Bodega Central</span>
                  <span className="text-gray-900 font-bold">ETA: 45 min</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div ref={cardsRef} className="lg:col-span-7 space-y-16 py-12">
          <div className="gsap-card-showcase">
            <h2 className="text-4xl lg:text-6xl font-bold leading-[1.1] tracking-tight text-gray-900 mb-4">
              Elimina la ansiedad
            </h2>
            <p className="text-zinc-500 text-2xl lg:text-3xl font-light leading-snug mb-12">
              de tus clientes finales.
            </p>

            <div className="relative pl-8 border-l-2 border-[#a37f2d]/30">
              <p className="text-zinc-600 text-lg leading-relaxed font-medium italic">
                &ldquo;Antes, nuestro equipo pasaba horas respondiendo correos y llamadas de
                clientes preguntando por su envío. Hoy, FleetFlow genera un enlace de
                seguimiento automático. El cliente sabe exactamente dónde está su carga en
                todo momento. Menos llamadas de soporte, más confianza.&rdquo;
              </p>
            </div>
          </div>

          {CARDS.map((card, i) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className={`gsap-card-showcase rounded-2xl border border-black/5 bg-white p-8 shadow-sm hover:shadow-lg transition-all duration-300 hover:border-[#a37f2d]/30 hover:-translate-y-1 ${i === CARDS.length - 1 ? "gsap-pod" : ""}`}
              >
                <div className="flex items-start gap-5">
                  <div className="w-12 h-12 rounded-xl bg-[#a37f2d]/10 flex items-center justify-center shrink-0 border border-[#a37f2d]/20">
                    <Icon className="w-5 h-5 text-[#a37f2d]" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{card.title}</h3>
                    <p className="text-zinc-600 text-base leading-relaxed">{card.desc}</p>
                    {i === CARDS.length - 1 && (
                      <button className="mt-6 px-6 py-3 rounded-xl bg-[#a37f2d] text-white font-semibold text-sm hover:bg-[#8c6a21] transition-all active:scale-[0.97] shadow-lg shadow-[#a37f2d]/20 inline-flex items-center gap-2">
                        <span>Ver Demo de Tracking</span>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
