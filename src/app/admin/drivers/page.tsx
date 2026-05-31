"use client";

import { useEffect, useState, useCallback } from "react";
import { User, Truck, Plus, X, Search } from "lucide-react";

interface Driver {
  id: number; name: string; email: string; phone: string | null;
}

interface Vehicle {
  id: number; plate: string; brand: string | null; model: string | null;
}

interface Assignment {
  id: number; driver_id: number; vehicle_id: number;
  driver_name: string; plate: string;
  assigned_at: string; ended_at: string | null;
}

const API = typeof window !== "undefined" ? (process.env.NEXT_PUBLIC_API_URL || "/api") : "/api";
function getToken() { return localStorage.getItem("token") || ""; }
async function api(path: string, opts?: RequestInit) {
  const r = await fetch(`${API}${path}`, {
    ...opts,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}`, ...opts?.headers },
  });
  return r.json();
}

export default function DriversPage() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAssign, setShowAssign] = useState(false);
  const [selectedDriver, setSelectedDriver] = useState("");
  const [selectedVehicle, setSelectedVehicle] = useState("");
  const [search, setSearch] = useState("");

  const loadData = useCallback(async () => {
    const [a, d, v] = await Promise.all([api("/assignments"), api("/drivers"), api("/fleet")]);
    if (Array.isArray(a)) setAssignments(a);
    if (Array.isArray(d)) setDrivers(d);
    if (Array.isArray(v)) setVehicles(v);
    setLoading(false);
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const handleAssign = async () => {
    if (!selectedDriver || !selectedVehicle) return;
    const result = await api("/assignments", {
      method: "POST",
      body: JSON.stringify({ driver_id: parseInt(selectedDriver), vehicle_id: parseInt(selectedVehicle) }),
    });
    if (result.id) {
      const driverName = drivers.find((d) => d.id === parseInt(selectedDriver))?.name || "";
      const plate = vehicles.find((v) => v.id === parseInt(selectedVehicle))?.plate || "";
      setAssignments([{ ...result, driver_name: driverName, plate }, ...assignments]);
      setShowAssign(false);
      setSelectedDriver("");
      setSelectedVehicle("");
    }
  };

  const handleUnassign = async (id: number) => {
    await api(`/assignments/${id}/unassign`, { method: "POST" });
    setAssignments(assignments.map((a) => a.id === id ? { ...a, ended_at: new Date().toISOString() } : a));
  };

  const activeAssignments = assignments.filter((a) => !a.ended_at);
  const history = assignments.filter((a) => a.ended_at);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Conductores</h1>
          <p className="text-sm text-gray-500 mt-0.5">{drivers.length} conductores, {activeAssignments.length} activos</p>
        </div>
        <button onClick={() => setShowAssign(true)}
          className="flex items-center gap-2 px-4 py-2 bg-[#a37f2d] text-white rounded-xl text-sm font-semibold hover:bg-[#b88f3d] transition-all active:scale-[0.97]"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Asignar</span>
        </button>
      </div>

      <div className="flex gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar conductor..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#a37f2d]/30"
          />
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">{[1, 2, 3].map((i) => <div key={i} className="h-16 rounded-2xl bg-gray-100 animate-pulse" />)}</div>
      ) : (
        <>
          <div className="space-y-2">
            <h2 className="text-sm font-semibold text-gray-700">Asignaciones activas</h2>
            {activeAssignments.length === 0 ? (
              <div className="text-center py-8 text-gray-400 text-sm">Sin asignaciones activas</div>
            ) : (
              <div className="space-y-2">
                {activeAssignments.filter((a) => !search || a.driver_name.toLowerCase().includes(search.toLowerCase())).map((a) => (
                  <div key={a.id} className="rounded-2xl border border-gray-200 bg-white p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-[#a37f2d]/10 flex items-center justify-center shrink-0">
                        <User className="w-4 h-4 text-[#a37f2d]" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">{a.driver_name}</p>
                        <p className="text-xs text-gray-500 flex items-center gap-1">
                          <Truck className="w-3 h-3" /> {a.plate}
                        </p>
                      </div>
                    </div>
                    <button onClick={() => handleUnassign(a.id)}
                      className="text-xs text-red-500 font-medium px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors active:scale-[0.97]"
                    >
                      Desasignar
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {history.length > 0 && (
            <div className="space-y-2">
              <h2 className="text-sm font-semibold text-gray-700 mt-4">Historial</h2>
              <div className="space-y-1">
                {history.slice(0, 5).map((a) => (
                  <div key={a.id} className="text-xs text-gray-400 flex items-center gap-2 px-1">
                    <span>{a.driver_name}</span>
                    <span>→</span>
                    <span>{a.plate}</span>
                    <span className="ml-auto">{new Date(a.assigned_at).toLocaleDateString("es-CL")}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2 mt-6">
            <h2 className="text-sm font-semibold text-gray-700">Todos los conductores</h2>
            <div className="space-y-2">
              {drivers.filter((d) => !search || d.name.toLowerCase().includes(search.toLowerCase())).map((d) => {
                const current = activeAssignments.find((a) => a.driver_id === d.id);
                return (
                  <div key={d.id} className="rounded-2xl border border-gray-200 bg-white p-4 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center shrink-0">
                        <User className="w-4 h-4 text-gray-500" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-gray-900 truncate">{d.name}</p>
                        <p className="text-xs text-gray-400">{d.email}{d.phone ? ` · ${d.phone}` : ""}</p>
                      </div>
                    </div>
                    {current ? (
                      <span className="text-xs text-[#a37f2d] font-medium">{current.plate}</span>
                    ) : (
                      <button onClick={() => { setSelectedDriver(d.id.toString()); setShowAssign(true); }}
                        className="text-xs text-gray-400 px-3 py-1.5 rounded-lg border border-gray-200 hover:border-gray-400 transition-colors active:scale-[0.97]"
                      >
                        Asignar
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {showAssign && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-4" onClick={() => setShowAssign(false)}>
          <div className="bg-white rounded-2xl w-full max-w-sm p-5 space-y-4" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-gray-900">Asignar vehículo</h2>
              <button onClick={() => setShowAssign(false)} className="p-1.5 rounded-lg hover:bg-gray-100"><X className="w-4 h-4" /></button>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-gray-500 font-medium">Conductor</label>
              <select value={selectedDriver} onChange={(e) => setSelectedDriver(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#a37f2d]/30"
              >
                <option value="">Seleccionar...</option>
                {drivers.filter((d) => !activeAssignments.find((a) => a.driver_id === d.id)).map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs text-gray-500 font-medium">Vehículo</label>
              <select value={selectedVehicle} onChange={(e) => setSelectedVehicle(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#a37f2d]/30"
              >
                <option value="">Seleccionar...</option>
                {vehicles.filter((v) => !activeAssignments.find((a) => a.vehicle_id === v.id)).map((v) => (
                  <option key={v.id} value={v.id}>{v.plate}{v.brand ? ` (${v.brand})` : ""}</option>
                ))}
              </select>
            </div>

            <button onClick={handleAssign}
              disabled={!selectedDriver || !selectedVehicle}
              className="w-full py-3 bg-[#a37f2d] text-white rounded-xl text-sm font-semibold hover:bg-[#b88f3d] transition-all active:scale-[0.97] disabled:opacity-50"
            >
              Asignar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
