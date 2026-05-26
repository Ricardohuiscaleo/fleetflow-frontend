"use client";

import { useEffect, useState } from "react";
import { apiGet, apiPost } from "@/lib/api";
import { cn } from "@/lib/utils";

export default function MaintenancePage() {
  const [list, setList] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ vehicle_id: 0, title: "", type: "preventivo", due_date: "", due_km: 0, description: "" });

  const load = () => {
    const token = localStorage.getItem("token");
    apiGet("/maintenance/upcoming", token || undefined).then(data => setList(Array.isArray(data) ? data : []));
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    await apiPost("/maintenance", form, token || undefined);
    setShowForm(false);
    load();
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold">Mantenimiento programado</h1>
        <button onClick={() => setShowForm(!showForm)} className="px-4 py-2 rounded-lg bg-emerald-500 text-zinc-950 font-semibold text-sm">
          + Nuevo
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="space-y-3 max-w-sm mb-8 p-4 rounded-2xl border border-zinc-800 bg-zinc-900/50">
          <input type="number" placeholder="ID vehículo" onChange={(e) => setForm({ ...form, vehicle_id: +e.target.value })} className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm" />
          <input placeholder="Título" onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm" />
          <input type="date" onChange={(e) => setForm({ ...form, due_date: e.target.value })} className="w-full px-3 py-2 rounded-lg bg-zinc-800 border border-zinc-700 text-sm" />
          <button type="submit" className="w-full py-2 rounded-lg bg-emerald-500 text-zinc-950 font-semibold text-sm">Crear</button>
        </form>
      )}

      <div className="grid gap-3">
        {list.map((m: any) => (
          <div key={m.id} className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-4 flex justify-between items-center">
            <div>
              <p className="font-semibold text-sm">{m.title}</p>
              <p className="text-xs text-zinc-500">{m.plate} · Vence: {new Date(m.due_date).toLocaleDateString()}</p>
            </div>
            <span className={cn("text-xs px-2 py-1 rounded-full", m.due_km > 0 ? "bg-amber-500/10 text-amber-400" : "bg-blue-500/10 text-blue-400")}>
              {m.due_km > 0 ? `${m.due_km} km` : "Por fecha"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
