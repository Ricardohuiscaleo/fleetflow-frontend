"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    const r = localStorage.getItem("role");
    if (r !== "admin") router.push("/login");
    setRole(r);
  }, [router]);

  if (!role) return null;

  return (
    <div className="min-h-screen bg-zinc-950">
      <nav className="flex items-center justify-between px-6 py-3 border-b border-zinc-800">
        <Link href="/" className="text-emerald-400 font-bold">FleetFlow</Link>
        <div className="flex gap-4 text-sm">
          <Link href="/admin/fleet" className="text-zinc-400 hover:text-white">Flota</Link>
          <Link href="/admin/fuel" className="text-zinc-400 hover:text-white">Combustible</Link>
          <Link href="/admin/maintenance" className="text-zinc-400 hover:text-white">Mantenimiento</Link>
          <Link href="/admin/supplies" className="text-zinc-400 hover:text-white">Insumos</Link>
          <button onClick={() => { localStorage.clear(); router.push("/"); }} className="text-zinc-500 hover:text-red-400">Salir</button>
        </div>
      </nav>
      <main className="p-6">{children}</main>
    </div>
  );
}
