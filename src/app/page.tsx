import Link from "next/link";
import { MapPin, ClipboardCheck, Fuel, Wrench, Package, BarChart3, Truck } from "lucide-react";
import HeroParallax from "@/components/HeroParallax";

const features = [
  { icon: MapPin, title: "Tracking GPS", desc: "Seguimiento en vivo en mapa interactivo con historial de rutas" },
  { icon: ClipboardCheck, title: "Checklists con fotos", desc: "Listas de verificación pre y post viaje con captura de imágenes" },
  { icon: Fuel, title: "Control de combustible", desc: "Registro de cargas, consumo por vehículo y detección de anomalías" },
  { icon: Wrench, title: "Mantenimiento programado", desc: "Alertas por kilometraje o fecha con órdenes de trabajo" },
  { icon: Package, title: "Control de insumos", desc: "Inventario de repuestos con alertas de stock mínimo" },
  { icon: BarChart3, title: "Dashboard KPIs", desc: "Indicadores de rendimiento y costos operativos de flota" },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-base">
      <header className="flex items-center justify-between px-6 py-4 border-b border-border">
        <div className="flex items-center gap-2">
          <Truck className="w-6 h-6 text-accent" />
          <span className="text-xl font-bold text-accent">FleetFlow</span>
        </div>
        <div className="flex gap-3">
          <Link href="/login" className="px-4 py-2 rounded-lg text-muted hover:text-text transition-colors text-sm">
            Iniciar sesión
          </Link>
          <Link href="/register" className="px-4 py-2 rounded-lg bg-accent text-zinc-950 font-semibold text-sm hover:bg-accent-hover transition-all active:scale-[0.97]">
            Registrarse
          </Link>
        </div>
      </header>

      <section className="flex flex-col items-center justify-center px-6 pt-24 pb-16 text-center">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-accent/20 bg-accent/10 text-accent text-xs mb-6">
          <Truck className="w-3.5 h-3.5" />
          Plataforma de logística inteligente
        </span>
        <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-4">
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-accent-hover">
            Controla tu flota
          </span>
          <br />en tiempo real
        </h1>
        <p className="text-muted max-w-lg mb-10 text-lg">
          Tracking GPS, checklists con fotos, control de combustible y mantenimiento programado.
        </p>

        <div className="w-full max-w-md flex gap-2">
          <input
            id="tracking-input"
            placeholder="Ingresa tu código de seguimiento"
            className="flex-1 px-4 py-3 rounded-xl bg-card border border-border text-text placeholder-text-dim text-sm"
          />
          <Link
            href="/track/demo"
            className="px-6 py-3 rounded-xl bg-accent text-zinc-950 font-semibold text-sm hover:bg-accent-hover transition-all active:scale-[0.97]"
          >
            Rastrear
          </Link>
        </div>
      </section>

      <div className="mb-16">
        <HeroParallax />
      </div>

      <section className="max-w-5xl mx-auto px-6 py-16 grid md:grid-cols-3 gap-6">
        {features.map((f) => {
          const Icon = f.icon;
          return (
            <div key={f.title} className="rounded-2xl border border-border bg-card p-6">
              <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center mb-3">
                <Icon className="w-5 h-5 text-accent" />
              </div>
              <h3 className="font-semibold mb-2">{f.title}</h3>
              <p className="text-sm text-muted">{f.desc}</p>
            </div>
          );
        })}
      </section>

      <section className="text-center px-6 py-16">
        <h2 className="text-2xl font-bold mb-3">¿Eres empresa de logística?</h2>
        <p className="text-muted mb-6">Gestión completa para flotas desde 1 hasta 500+ camiones</p>
        <Link href="/register" className="inline-flex px-8 py-3 rounded-xl bg-accent text-zinc-950 font-semibold hover:bg-accent-hover transition-all active:scale-[0.97]">
          Crear cuenta gratuita
        </Link>
      </section>

      <footer className="text-center px-6 py-8 border-t border-border text-sm text-dim">
        FleetFlow — parte del ecosistema Digitalizatodo
      </footer>
    </div>
  );
}
