"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import { apiPost, apiGet } from "@/lib/api";

export default function ChecklistsPage() {
  const [items, setItems] = useState([{ name: "", pass: true, note: "" }]);

  const addItem = () => setItems([...items, { name: "", pass: true, note: "" }]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    await apiPost("/checklists", { vehicle_id: 0, type: "pre-viaje", items, notes: "" }, token || undefined);
  };

  return (
    <div>
      <h1 className="text-xl font-bold mb-6">Checklist diario</h1>
      <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
        {items.map((item, i) => (
          <div key={i} className="flex gap-2 items-center">
            <input
              placeholder="Ítem"
              value={item.name}
              onChange={(e) => {
                const next = [...items];
                next[i].name = e.target.value;
                setItems(next);
              }}
              className="flex-1 px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-700 text-sm"
            />
            <select
              value={item.pass ? "ok" : "fail"}
              onChange={(e) => {
                const next = [...items];
                next[i].pass = e.target.value === "ok";
                setItems(next);
              }}
              className="px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-700 text-sm"
            >
              <option value="ok"><Check className="w-4 h-4 inline" /> OK</option>
              <option value="fail"><X className="w-4 h-4 inline" /> FALLA</option>
            </select>
          </div>
        ))}
        <button type="button" onClick={addItem} className="text-sm text-emerald-400">+ Agregar ítem</button>
        <button type="submit" className="block w-full py-3 rounded-xl bg-emerald-500 text-zinc-950 font-semibold">
          Guardar checklist
        </button>
      </form>
    </div>
  );
}
