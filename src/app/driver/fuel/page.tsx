"use client";

import { useState } from "react";
import { apiPost } from "@/lib/api";

export default function FuelPage() {
  const [form, setForm] = useState({ vehicle_id: 0, liters: 0, amount: 0, km: 0, station: "" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    await apiPost("/fuel", form, token || undefined);
  };

  return (
    <div>
      <h1 className="text-xl font-bold mb-6">Registrar carga de combustible</h1>
      <form onSubmit={handleSubmit} className="space-y-4 max-w-sm">
        <input placeholder="ID vehículo" type="number" onChange={(e) => setForm({ ...form, vehicle_id: +e.target.value })} className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-700" />
        <input placeholder="Litros" type="number" step="0.1" onChange={(e) => setForm({ ...form, liters: +e.target.value })} className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-700" />
        <input placeholder="Monto $" type="number" step="0.1" onChange={(e) => setForm({ ...form, amount: +e.target.value })} className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-700" />
        <input placeholder="Kilometraje" type="number" onChange={(e) => setForm({ ...form, km: +e.target.value })} className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-700" />
        <input placeholder="Estación de servicio" onChange={(e) => setForm({ ...form, station: e.target.value })} className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-700" />
        <button type="submit" className="w-full py-3 rounded-xl bg-amber-500 text-zinc-950 font-semibold">Registrar</button>
      </form>
    </div>
  );
}
