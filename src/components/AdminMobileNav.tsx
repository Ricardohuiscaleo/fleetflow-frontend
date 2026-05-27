"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Truck, ClipboardList, LayoutDashboard, Users, Menu } from "lucide-react";

const tabs = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/fleet", label: "Flota", icon: Truck },
  { href: "/admin/orders", label: "Órdenes", icon: ClipboardList },
  { href: "/admin/drivers", label: "Conductores", icon: Users },
];

interface Props {
  onMenuClick: () => void;
}

export default function AdminMobileNav({ onMenuClick }: Props) {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200 lg:hidden safe-area-bottom">
      <div className="flex items-center justify-around h-16">
        {tabs.map((t) => {
          const active = pathname === t.href || pathname.startsWith(t.href + "/");
          const Icon = t.icon;
          return (
            <Link
              key={t.href}
              href={t.href}
              className={`flex flex-col items-center justify-center gap-0.5 px-3 py-1 min-w-0 ${
                active ? "text-[#a37f2d]" : "text-gray-500"
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium leading-tight">{t.label}</span>
            </Link>
          );
        })}
        <button
          onClick={onMenuClick}
          className="flex flex-col items-center justify-center gap-0.5 px-3 py-1 text-gray-500 min-w-0"
        >
          <Menu className="w-5 h-5" />
          <span className="text-[10px] font-medium leading-tight">Más</span>
        </button>
      </div>
    </nav>
  );
}
