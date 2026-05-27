"use client";

import { useEffect, useState } from "react";
import { Plus, Search, Filter } from "lucide-react";

interface Order {
  id: number;
  vehicle_id: number | null;
  driver_id: number | null;
  status: string;
  origin_address: string | null;
  dest_address: string | null;
  client_name: string | null;
  client_phone: string | null;
  notes: string | null;
  pod_signature: string | null;
  pod_photo: string | null;
  delivered_at: string | null;
  created_at: string;
}

const statusColors: Record<string, string> = {
  assigned: "bg-blue-100 text-blue-700",
  picked_up: "bg-amber-100 text-amber-700",
  in_transit: "bg-indigo-100 text-indigo-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-gray-100 text-gray-500",
};

const statusLabels: Record<string, string> = {
  assigned: "Asignada",
  picked_up: "Recogida",
  in_transit: "En tránsito",
  delivered: "Entregada",
  cancelled: "Cancelada",
};

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    const API = process.env.NEXT_PUBLIC_API_URL || "/api";
    fetch(`${API}/orders`, { headers: { Authorization: `Bearer ${token}` } })
      .then((r) => r.json())
      .then((data) => { if (Array.isArray(data)) setOrders(data); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Órdenes</h1>
          <p className="text-sm text-gray-500 mt-0.5">{orders.length} entregas</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-[#a37f2d] text-white rounded-xl text-sm font-semibold hover:bg-[#b88f3d] transition-all active:scale-[0.97]">
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Nueva orden</span>
        </button>
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            placeholder="Buscar orden..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#a37f2d]/30"
          />
        </div>
        <button className="p-2 rounded-xl border border-gray-200 bg-white text-gray-500 hover:bg-gray-50">
          <Filter className="w-4 h-4" />
        </button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-gray-100 animate-pulse" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-sm">Sin órdenes aún</p>
          <p className="text-xs mt-1">Crea la primera orden para empezar</p>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <div
              key={o.id}
              className="rounded-2xl border border-gray-200 bg-white p-4 hover:shadow-sm transition-all cursor-pointer active:scale-[0.99]"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-gray-900 text-sm">#{o.id}</span>
                    {o.client_name && (
                      <span className="text-sm text-gray-600 truncate">{o.client_name}</span>
                    )}
                  </div>
                  {o.dest_address && (
                    <p className="text-xs text-gray-500 truncate">{o.dest_address}</p>
                  )}
                  {o.origin_address && (
                    <p className="text-xs text-gray-400 truncate mt-0.5">← {o.origin_address}</p>
                  )}
                </div>
                <span className={`shrink-0 text-[11px] font-semibold px-2.5 py-1 rounded-full ${statusColors[o.status] || "bg-gray-100 text-gray-600"}`}>
                  {statusLabels[o.status] || o.status}
                </span>
              </div>
              <div className="flex items-center gap-3 mt-3 text-xs text-gray-400">
                <span>{new Date(o.created_at).toLocaleDateString("es-CL", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
                {o.delivered_at && <span>✓ {new Date(o.delivered_at).toLocaleTimeString("es-CL", { hour: "2-digit", minute: "2-digit" })}</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
