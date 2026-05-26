"use client";

import { useEffect, useState } from "react";
import { apiGet } from "@/lib/api";

export default function FleetPage() {
  const [vehicles, setVehicles] = useState<any[]>([]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    apiGet("/fleet", token || undefined).then(data => Array.isArray(data) && setVehicles(data));
  }, []);

  return (
    <div>
      <h1 className="text-xl font-bold mb-6">Flota</h1>
      <div className="grid gap-4">
        {vehicles.map((v: any) => (
          <div key={v.id} className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 flex justify-between items-center">
            <div>
              <p className="font-semibold">{v.plate}</p>
              <p className="text-sm text-zinc-400">{v.brand} {v.model} · {v.year}</p>
            </div>
            <div className="text-right text-sm">
              <p className="text-zinc-400">{v.lat?.toFixed(4)}, {v.lng?.toFixed(4)}</p>
              <p className={v.speed > 0 ? "text-emerald-400" : "text-zinc-500"}>{v.speed} km/h</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
