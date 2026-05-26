"use client";

import { useEffect, useState } from "react";
import { apiGet } from "@/lib/api";

export default function FuelPage() {
  const [summary, setSummary] = useState<any>({});

  useEffect(() => {
    const token = localStorage.getItem("token");
    apiGet("/fuel/summary", token || undefined).then(setSummary);
  }, []);

  return (
    <div>
      <h1 className="text-xl font-bold mb-6">Control de combustible</h1>
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 max-w-xs">
        <p className="text-sm text-zinc-400">Total litros cargados</p>
        <p className="text-3xl font-bold text-emerald-400">{summary.total_liters?.toFixed(0) || 0} L</p>
      </div>
    </div>
  );
}
