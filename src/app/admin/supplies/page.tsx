"use client";

import { useEffect, useState } from "react";
import { apiGet } from "@/lib/api";
import { cn } from "@/lib/utils";

export default function SuppliesPage() {
  const [supplies, setSupplies] = useState<any[]>([]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    apiGet("/supplies/low-stock", token || undefined).then(data => setSupplies(Array.isArray(data) ? data : []));
  }, []);

  return (
    <div>
      <h1 className="text-xl font-bold mb-6">Alertas de stock bajo</h1>
      {supplies.length === 0 && <p className="text-dim">Sin alertas</p>}
      <div className="grid gap-3">
        {supplies.map((s: any) => (
          <div key={s.id} className="rounded-xl border border-rust/20 bg-rust/5 p-4 flex justify-between items-center">
            <div>
              <p className="font-semibold text-sm">{s.name}</p>
              <p className="text-xs text-dim">{s.plate}</p>
            </div>
            <div className="text-right">
              <p className={cn("text-sm font-bold", s.qty <= s.min_qty ? "text-rust" : "text-muted")}>
                {s.qty} / {s.min_qty} {s.unit}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
