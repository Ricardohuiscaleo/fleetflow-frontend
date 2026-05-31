"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Search, Filter, X, MapPin } from "lucide-react";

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
  delivered_at: string | null;
  created_at: string;
}

interface Driver {
  id: number; name: string; email: string; phone: string | null;
}

interface Vehicle {
  id: number; plate: string; brand: string | null; model: string | null;
}

const statusColors: Record<string, string> = {
  assigned: "bg-blue-100 text-blue-700",
  picked_up: "bg-amber-100 text-amber-700",
  in_transit: "bg-indigo-100 text-indigo-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-gray-100 text-gray-500",
};

const statusLabels: Record<string, string> = {
  assigned: "Asignada", picked_up: "Recogida", in_transit: "En tránsito",
  delivered: "Entregada", cancelled: "Cancelada",
};

const API = typeof window !== "undefined" ? (process.env.NEXT_PUBLIC_API_URL || "/api") : "/api";

function getToken() { return localStorage.getItem("token") || ""; }

async function api(path: string, opts?: RequestInit) {
  const r = await fetch(`${API}${path}`, {
    ...opts,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}`, ...opts?.headers },
  });
  return r.json();
}

export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [search, setSearch] = useState("");
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [creating, setCreating] = useState(false);

  // Create form state
  const [form, setForm] = useState({
    driver_id: "", vehicle_id: "", client_name: "", client_phone: "",
    origin_address: "", dest_address: "", notes: "",
  });

  useEffect(() => {
    const token = getToken();
    if (!token) return;
    Promise.all([
      api("/orders"),
      api("/drivers"),
      api("/fleet"),
    ]).then(([ordersData, driversData, fleetData]) => {
      if (Array.isArray(ordersData)) setOrders(ordersData);
      if (Array.isArray(driversData)) setDrivers(driversData);
      if (Array.isArray(fleetData)) setVehicles(fleetData);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const filtered = orders.filter((o) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (o.client_name?.toLowerCase().includes(q) ||
      o.dest_address?.toLowerCase().includes(q) ||
      o.id.toString().includes(q));
  });

  const handleCreate = async () => {
    setCreating(true);
    const payload: Record<string, any> = {
      client_name: form.client_name || null,
      client_phone: form.client_phone || null,
      origin_address: form.origin_address || null,
      dest_address: form.dest_address || null,
      notes: form.notes || null,
    };
    if (form.driver_id) payload.driver_id = parseInt(form.driver_id);
    if (form.vehicle_id) payload.vehicle_id = parseInt(form.vehicle_id);

    const result = await api("/orders", { method: "POST", body: JSON.stringify(payload) });
    if (result.id) {
      setOrders([result, ...orders]);
      setShowCreate(false);
      setForm({ driver_id: "", vehicle_id: "", client_name: "", client_phone: "", origin_address: "", dest_address: "", notes: "" });
    }
    setCreating(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Órdenes</h1>
          <p className="text-sm text-gray-500 mt-0.5">{orders.length} entregas</p>
        </div>
        <button onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 px-4 py-2 bg-[#a37f2d] text-white rounded-xl text-sm font-semibold hover:bg-[#b88f3d] transition-all active:scale-[0.97]"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Nueva orden</span>
        </button>
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar orden..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#a37f2d]/30"
          />
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-24 rounded-2xl bg-gray-100 animate-pulse" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <p className="text-sm">{search ? "Sin resultados" : "Sin órdenes aún"}</p>
          <p className="text-xs mt-1">{search ? "Intenta con otro término" : "Crea la primera orden para empezar"}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((o) => (
            <div key={o.id} onClick={() => router.push(`/admin/orders/${o.id}`)}
              className="rounded-2xl border border-gray-200 bg-white p-4 hover:shadow-sm transition-all cursor-pointer active:scale-[0.99]"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-gray-900 text-sm">#{o.id}</span>
                    {o.client_name && <span className="text-sm text-gray-600 truncate">{o.client_name}</span>}
                  </div>
                  {o.dest_address && <p className="text-xs text-gray-500 truncate">{o.dest_address}</p>}
                  {o.origin_address && <p className="text-xs text-gray-400 truncate mt-0.5">← {o.origin_address}</p>}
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

      {showCreate && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-4" onClick={() => setShowCreate(false)}>
          <div className="bg-white rounded-2xl w-full max-w-md p-5 space-y-4 max-h-[90vh] overflow-auto" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">Nueva orden</h2>
              <button onClick={() => setShowCreate(false)} className="p-1.5 rounded-lg hover:bg-gray-100"><X className="w-4 h-4" /></button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs text-gray-500 font-medium">Conductor</label>
                <select value={form.driver_id} onChange={(e) => setForm({ ...form, driver_id: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#a37f2d]/30"
                >
                  <option value="">Sin asignar</option>
                  {drivers.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-gray-500 font-medium">Vehículo</label>
                <select value={form.vehicle_id} onChange={(e) => setForm({ ...form, vehicle_id: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#a37f2d]/30"
                >
                  <option value="">Sin asignar</option>
                  {vehicles.map((v) => <option key={v.id} value={v.id}>{v.plate}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs text-gray-500 font-medium">Cliente</label>
                <input value={form.client_name} onChange={(e) => setForm({ ...form, client_name: e.target.value })}
                  placeholder="Nombre" className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#a37f2d]/30"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs text-gray-500 font-medium">Teléfono</label>
                <input value={form.client_phone} onChange={(e) => setForm({ ...form, client_phone: e.target.value })}
                  placeholder="+56 9 ..." className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#a37f2d]/30"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-gray-500 font-medium flex items-center gap-1"><MapPin className="w-3 h-3" /> Dirección origen</label>
              <input value={form.origin_address} onChange={(e) => setForm({ ...form, origin_address: e.target.value })}
                placeholder="Calle, ciudad..." className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#a37f2d]/30"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-gray-500 font-medium flex items-center gap-1"><MapPin className="w-3 h-3 text-rose-400" /> Dirección destino</label>
              <input value={form.dest_address} onChange={(e) => setForm({ ...form, dest_address: e.target.value })}
                placeholder="Calle, ciudad..." className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#a37f2d]/30"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-gray-500 font-medium">Notas</label>
              <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}
                rows={2} placeholder="Instrucciones especiales..."
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#a37f2d]/30 resize-none"
              />
            </div>

            <button onClick={handleCreate} disabled={creating}
              className="w-full py-3 bg-[#a37f2d] text-white rounded-xl text-sm font-semibold hover:bg-[#b88f3d] transition-all active:scale-[0.97] disabled:opacity-50"
            >
              {creating ? "Creando..." : "Crear orden"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
