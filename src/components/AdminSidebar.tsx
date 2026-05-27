"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Truck, Users, ClipboardList, Fuel, Wrench, Package, BarChart3, Settings, LayoutDashboard, LogOut, X } from "lucide-react";

const links = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/fleet", label: "Flota", icon: Truck },
  { href: "/admin/drivers", label: "Conductores", icon: Users },
  { href: "/admin/orders", label: "Órdenes", icon: ClipboardList },
  { href: "/admin/maintenance", label: "Mantenimiento", icon: Wrench },
  { href: "/admin/fuel", label: "Combustible", icon: Fuel },
  { href: "/admin/supplies", label: "Insumos", icon: Package },
  { href: "/admin/reports", label: "Reportes", icon: BarChart3 },
  { href: "/admin/settings", label: "Configuración", icon: Settings },
];

interface Props {
  open: boolean;
  onClose: () => void;
}

export default function AdminSidebar({ open, onClose }: Props) {
  const pathname = usePathname();

  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-black/30 z-40 lg:hidden" onClick={onClose} />
      )}
      <aside
        className={`fixed top-0 left-0 z-50 h-full w-64 bg-white border-r border-gray-200 shadow-lg transition-transform duration-300 lg:translate-x-0 lg:static lg:z-auto ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 h-16 border-b border-gray-100">
          <Link href="/admin" className="text-lg font-bold text-[#a37f2d]">FleetFlow</Link>
          <button onClick={onClose} className="lg:hidden p-1 hover:bg-gray-100 rounded">
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>
        <nav className="p-3 space-y-1 overflow-y-auto h-[calc(100%-64px)]">
          {links.map((l) => {
            const active = pathname === l.href || pathname.startsWith(l.href + "/");
            const Icon = l.icon;
            return (
              <Link
                key={l.href}
                href={l.href}
                onClick={onClose}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#a37f2d]/10 text-[#a37f2d]"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                }`}
              >
                <Icon className="w-5 h-5 shrink-0" />
                {l.label}
              </Link>
            );
          })}
          <div className="pt-4 mt-4 border-t border-gray-100">
            <button
              onClick={() => { localStorage.clear(); window.location.href = "/"; }}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-gray-500 hover:bg-gray-100 hover:text-gray-700 w-full transition-colors"
            >
              <LogOut className="w-5 h-5 shrink-0" />
              Salir
            </button>
          </div>
        </nav>
      </aside>
    </>
  );
}
