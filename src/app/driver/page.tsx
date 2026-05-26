"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiGet } from "@/lib/api";
import { createGpsSender } from "@/lib/ws-gps";
import { MapPin, Navigation, RefreshCw, Truck } from "lucide-react";

export default function DriverHome() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [selectedVehicle, setSelectedVehicle] = useState<string>("");
  const [gpsStatus, setGpsStatus] = useState("iniciando...");
  const [lastPos, setLastPos] = useState<{ lat: number; lng: number; speed: number; heading: number } | null>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) { router.push("/login"); return; }

    const role = localStorage.getItem("role");
    if (role !== "driver") { router.push("/login"); return; }

    apiGet("/me", token).then((data) => {
      setUser(data);
      if (Array.isArray(data?.vehicles)) setVehicles(data.vehicles);
    });
  }, [router]);

  const vid = selectedVehicle ? parseInt(selectedVehicle) : 0;

  useEffect(() => {
    if (!vid || !active) return;
    const token = localStorage.getItem("token") || "";
    const stop = createGpsSender(vid, token, (status) => {
      setGpsStatus(status);
    });

    const interval = setInterval(() => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => setLastPos({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            speed: pos.coords.speed || 0,
            heading: pos.coords.heading || 0,
          }),
          () => {},
          { enableHighAccuracy: true, timeout: 5000 },
        );
      }
    }, 5000);

    return () => { stop(); clearInterval(interval); };
  }, [vid, active]);

  const plate = vehicles.find(v => v.id === vid)?.plate || "";

  return (
    <div className="space-y-6 max-w-lg mx-auto">
      <h1 className="text-xl font-bold">Panel del Conductor</h1>

      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5">
        <label className="text-sm text-zinc-400 mb-2 block">Vehículo asignado</label>
        <select
          value={selectedVehicle}
          onChange={(e) => setSelectedVehicle(e.target.value)}
          disabled={active}
          className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-700 text-zinc-100 text-sm appearance-none cursor-pointer"
        >
          <option value="">Seleccionar vehículo</option>
          {vehicles.map((v) => (
            <option key={v.id} value={v.id}>{v.plate} — {v.brand} {v.model}</option>
          ))}
        </select>
      </div>

      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5">
        {!active ? (
          <div className="text-center py-6">
            <MapPin className="w-12 h-12 text-zinc-600 mx-auto mb-3" />
            <p className="text-zinc-400 text-sm mb-2">Compartir ubicación en vivo</p>
            <p className="text-zinc-600 text-xs mb-4">El GPS se enviará cada 5s para tracking en tiempo real</p>
            <button
              onClick={() => vid ? setActive(true) : null}
              disabled={!vid}
              className={`px-6 py-3 rounded-xl font-semibold text-sm transition-all active:scale-[0.97] ${
                vid
                  ? "bg-emerald-500 text-zinc-950 hover:bg-emerald-400"
                  : "bg-zinc-800 text-zinc-500 cursor-not-allowed"
              }`}
            >
              Iniciar GPS {plate && `— ${plate}`}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm">
                <RefreshCw className="w-4 h-4 text-emerald-400 animate-spin" />
                <Truck className="w-4 h-4 text-zinc-300" />
                {plate}
              </span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${
                gpsStatus === "conectado" ? "bg-emerald-500/10 text-emerald-400" : "bg-amber-500/10 text-amber-400"
              }`}>
                {gpsStatus}
              </span>
            </div>

            {lastPos && (
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl bg-zinc-800/50 p-3">
                  <p className="text-zinc-500 text-xs mb-1">Latitud</p>
                  <p className="font-mono">{lastPos.lat.toFixed(6)}</p>
                </div>
                <div className="rounded-xl bg-zinc-800/50 p-3">
                  <p className="text-zinc-500 text-xs mb-1">Longitud</p>
                  <p className="font-mono">{lastPos.lng.toFixed(6)}</p>
                </div>
                <div className="rounded-xl bg-zinc-800/50 p-3">
                  <p className="text-zinc-500 text-xs mb-1">Velocidad</p>
                  <p className="font-mono text-emerald-400">{lastPos.speed.toFixed(1)} km/h</p>
                </div>
                <div className="rounded-xl bg-zinc-800/50 p-3">
                  <p className="text-zinc-500 text-xs mb-1">Dirección</p>
                  <Navigation className="w-4 h-4 inline" /> {lastPos.heading.toFixed(0)}°
                </div>
              </div>
            )}

            <button
              onClick={() => setActive(false)}
              className="w-full py-2 rounded-xl border border-zinc-700 text-zinc-400 text-sm hover:bg-zinc-800 transition-all"
            >
              Detener GPS
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
