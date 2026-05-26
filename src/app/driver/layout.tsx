"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function DriverLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    const r = localStorage.getItem("role");
    if (r !== "driver") router.push("/login");
    setRole(r);
  }, [router]);

  if (!role) return null;

  return (
    <div className="min-h-screen bg-base">
      <nav className="flex items-center justify-between px-6 py-3 border-b border-border">
        <Link href="/" className="text-accent font-bold">FleetFlow</Link>
        <div className="flex gap-4 text-sm">
          <Link href="/driver" className="text-muted hover:text-text">GPS</Link>
          <Link href="/driver/checklists" className="text-muted hover:text-text">Checklists</Link>
          <Link href="/driver/fuel" className="text-muted hover:text-text">Combustible</Link>
          <Link href="/driver/supplies" className="text-muted hover:text-text">Insumos</Link>
          <button
            onClick={() => { localStorage.clear(); router.push("/"); }}
            className="text-dim hover:text-rust"
          >
            Salir
          </button>
        </div>
      </nav>
      <main className="p-6">{children}</main>
    </div>
  );
}
