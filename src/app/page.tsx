import Link from "next/link";
import { MapPin, ClipboardCheck, Fuel, Wrench, Package, BarChart3, Truck } from "lucide-react";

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
    <div className="min-h-screen bg-zinc-950">
      <header className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
        <div className="flex items-center gap-2">
          <Truck className="w-6 h-6 text-emerald-400" />
          <span className="text-xl font-bold text-emerald-400">FleetFlow</span>
        </div>
        <div className="flex gap-3">
          <Link href="/login" className="px-4 py-2 rounded-lg text-zinc-300 hover:text-white transition-colors text-sm">
            Iniciar sesión
          </Link>
          <Link href="/register" className="px-4 py-2 rounded-lg bg-emerald-500 text-zinc-950 font-semibold text-sm hover:bg-emerald-400 transition-all active:scale-[0.97]">
            Registrarse
          </Link>
        </div>
      </header>

      <section className="flex flex-col items-center justify-center px-6 pt-24 pb-16 text-center">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 text-xs mb-6">
          <Truck className="w-3.5 h-3.5" />
          Plataforma de logística inteligente
        </span>
        <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-4">
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-emerald-200">
            Controla tu flota
          </span>
          <br />en tiempo real
        </h1>
        <p className="text-zinc-400 max-w-lg mb-10 text-lg">
          Tracking GPS, checklists con fotos, control de combustible y mantenimiento programado.
        </p>

        <div className="w-full max-w-md flex gap-2">
          <input
            id="tracking-input"
            placeholder="Ingresa tu código de seguimiento"
            className="flex-1 px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-100 placeholder-zinc-500 text-sm"
          />
          <Link
            href="/track/demo"
            className="px-6 py-3 rounded-xl bg-emerald-500 text-zinc-950 font-semibold text-sm hover:bg-emerald-400 transition-all active:scale-[0.97]"
          >
            Rastrear
          </Link>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-6 py-16 grid md:grid-cols-3 gap-6">
        {features.map((f) => {
          const Icon = f.icon;
          return (
            <div key={f.title} className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-3">
                <Icon className="w-5 h-5 text-emerald-400" />
              </div>
              <h3 className="font-semibold mb-2">{f.title}</h3>
              <p className="text-sm text-zinc-400">{f.desc}</p>
            </div>
          );
        })}
      </section>

      <section className="text-center px-6 py-16">
        <h2 className="text-2xl font-bold mb-3">¿Eres empresa de logística?</h2>
        <p className="text-zinc-400 mb-6">Gestión completa para flotas desde 1 hasta 500+ camiones</p>
        <Link href="/register" className="inline-flex px-8 py-3 rounded-xl bg-emerald-500 text-zinc-950 font-semibold hover:bg-emerald-400 transition-all active:scale-[0.97]">
          Crear cuenta gratuita
        </Link>
      </section>

      <footer className="text-center px-6 py-8 border-t border-zinc-800 text-sm text-zinc-500">
        FleetFlow — parte del ecosistema Digitalizatodo
      </footer>
    </div>
  );
}
