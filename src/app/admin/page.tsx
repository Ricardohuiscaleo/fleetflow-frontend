"use client";

import Link from "next/link";
import { Truck, ClipboardList, Users, Fuel, Wrench, Package } from "lucide-react";

const cards = [
  { label: "Flota", href: "/admin/fleet", icon: Truck, desc: "Mapa en vivo", color: "bg-[#a37f2d]/10 text-[#a37f2d]" },
  { label: "Órdenes", href: "/admin/orders", icon: ClipboardList, desc: "Entregas y POD", color: "bg-blue-500/10 text-blue-600" },
  { label: "Conductores", href: "/admin/drivers", icon: Users, desc: "Gestión de conductores", color: "bg-emerald-500/10 text-emerald-600" },
  { label: "Combustible", href: "/admin/fuel", icon: Fuel, desc: "Cargas y consumo", color: "bg-amber-500/10 text-amber-600" },
  { label: "Mantenimiento", href: "/admin/maintenance", icon: Wrench, desc: "Servicios programados", color: "bg-rose-500/10 text-rose-600" },
  { label: "Insumos", href: "/admin/supplies", icon: Package, desc: "Inventario por vehículo", color: "bg-violet-500/10 text-violet-600" },
];

export default function AdminDashboard() {
  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Panel de Control</h1>
        <p className="text-sm text-gray-500 mt-1">Resumen general de tu flota</p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <Link
              key={c.href}
              href={c.href}
              className="rounded-2xl border border-gray-200 bg-white p-5 hover:shadow-md transition-all hover:-translate-y-0.5 active:scale-[0.98]"
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${c.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="font-semibold text-gray-900 text-sm">{c.label}</h3>
              <p className="text-xs text-gray-500 mt-0.5">{c.desc}</p>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
