"use client";

import Link from "next/link";
import { Truck } from "lucide-react";
import TrackingShowcase from "@/components/TrackingShowcase";
import { useState } from "react";

export default function Home() {
  const [trackCode, setTrackCode] = useState("");
  return (
    <div className="min-h-screen" style={{ backgroundColor: "#f5f4ef" }}>
      <header className="flex items-center justify-between px-6 py-4 border-b border-black/5 sticky top-0 z-50 backdrop-blur-md" style={{ backgroundColor: "#f5f4ef" }}>
        <div className="flex items-center gap-2">
          <Truck className="w-6 h-6" style={{ color: "#a37f2d" }} />
          <span className="text-xl font-bold" style={{ color: "#a37f2d" }}>FleetFlow</span>
        </div>
        <div className="flex gap-3">
          <Link href="/login" className="px-4 py-2 rounded-lg text-zinc-600 hover:text-zinc-900 transition-colors text-sm font-medium">
            Iniciar sesión
          </Link>
          <Link
            href="/register"
            className="px-4 py-2 rounded-lg text-sm active:scale-[0.97] text-white font-semibold shadow-md transition-all hover:-translate-y-0.5"
            style={{ backgroundColor: "#a37f2d", boxShadow: "0 4px 14px 0 rgba(163, 127, 45, 0.2)" }}
          >
            Registrarse
          </Link>
        </div>
      </header>

      <section className="flex flex-col items-center justify-center px-6 pt-24 pb-20 text-center relative min-h-[calc(100vh-57px)]">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-white rounded-full blur-[100px] opacity-60 pointer-events-none" />

        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-semibold mb-6 tracking-wide uppercase" style={{ borderColor: "rgba(163,127,45,0.2)", color: "#a37f2d", backgroundColor: "rgba(163,127,45,0.05)" }}>
          <Truck className="w-3.5 h-3.5" />
          Plataforma de logística inteligente
        </span>
        <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 leading-tight text-gray-900">
          <span className="bg-gradient-to-r from-[#a37f2d] to-[#c9a756] bg-clip-text text-transparent">
            Controla tu flota
          </span>
          <br />
          en tiempo real
        </h1>
        <p className="text-zinc-600 max-w-lg mb-10 text-lg">
          Tracking GPS, checklists con fotos, control de combustible y notificaciones proactivas para tus clientes.
        </p>
        <div className="w-full max-w-md flex gap-2 relative z-10 shadow-sm rounded-xl">
          <input
            id="tracking-input"
            placeholder="Ingresa tu código de seguimiento..."
            value={trackCode}
            onChange={(e) => setTrackCode(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && trackCode.trim() && (window.location.href = `/track/${encodeURIComponent(trackCode.trim())}`)}
            className="flex-1 px-5 py-3 rounded-xl bg-white border border-gray-200 text-gray-900 placeholder-zinc-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#a37f2d] transition-all"
          />
          <Link
            href={`/track/${trackCode.trim() || "demo"}`}
            className="px-8 py-3 rounded-xl text-white font-semibold text-sm active:scale-[0.97] transition-all hover:-translate-y-0.5"
            style={{ backgroundColor: "#a37f2d", boxShadow: "0 4px 14px 0 rgba(163, 127, 45, 0.2)" }}
          >
            Rastrear
          </Link>
        </div>
      </section>

      <TrackingShowcase />

      <section className="text-center px-6 py-20 border-t border-black/5" style={{ backgroundColor: "#ffffff" }}>
        <h2 className="text-3xl font-bold mb-4 text-gray-900">¿Eres empresa de logística?</h2>
        <p className="text-zinc-600 mb-8 max-w-xl mx-auto">Gestión completa para flotas desde 1 hasta 500+ camiones. Digitaliza tus procesos hoy mismo.</p>
        <Link
          href="/register"
          className="inline-flex px-8 py-3.5 rounded-xl text-white font-semibold text-sm transition-all active:scale-[0.97] hover:-translate-y-0.5"
          style={{ backgroundColor: "#a37f2d", boxShadow: "0 4px 14px 0 rgba(163, 127, 45, 0.2)" }}
        >
          Crear cuenta gratuita
        </Link>
      </section>

      <footer className="text-center px-6 py-8 border-t border-black/5 text-sm text-zinc-500" style={{ backgroundColor: "#f5f4ef" }}>
        FleetFlow — parte del ecosistema Digitalizatodo
      </footer>
    </div>
  );
}
