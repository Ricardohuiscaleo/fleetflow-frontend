"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiGet } from "@/lib/api";
import { MapPin, Navigation, RefreshCw, Truck, Map } from "lucide-react";

export default function DriverHome() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [selectedVehicle, setSelectedVehicle] = useState<string>("");
  const [status, setStatus] = useState("iniciando...");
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
  const plate = vehicles.find(v => v.id === vid)?.plate || "";
  const API = process.env.NEXT_PUBLIC_API_URL || "/api";

  useEffect(() => {
    if (!vid || !active) return;
    const token = localStorage.getItem("token") || "";
    setStatus("enviando...");

    const send = async (pos: GeolocationPosition) => {
      try {
        await fetch(`${API}/position`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({
            vehicle_id: vid,
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            speed: pos.coords.speed || 0,
            heading: pos.coords.heading || 0,
          }),
        });
      } catch {}
    };

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setLastPos({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          speed: pos.coords.speed || 0,
          heading: pos.coords.heading || 0,
        });
        send(pos).then(() => setStatus("enviado"));
      },
      (err) => setStatus(`error GPS (${err.code})`),
      { enableHighAccuracy: true, maximumAge: 3000, timeout: 5000 },
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
      setStatus("detenido");
    };
  }, [vid, active]);

  return (
    <div className="space-y-6 max-w-lg mx-auto">
      <h1 className="text-xl font-bold">Panel del Conductor</h1>

      <div className="rounded-2xl border border-border bg-card p-5">
        <label className="text-sm text-muted mb-2 block">Vehículo asignado</label>
        <select
          value={selectedVehicle}
          onChange={(e) => setSelectedVehicle(e.target.value)}
          disabled={active}
          className="w-full px-4 py-3 rounded-xl bg-card border border-border text-text text-sm appearance-none cursor-pointer"
        >
          <option value="">Seleccionar vehículo</option>
          {vehicles.map((v) => (
            <option key={v.id} value={v.id}>{v.plate} — {v.brand} {v.model}</option>
          ))}
        </select>
      </div>

      <div className="rounded-2xl border border-border bg-card p-5">
        {!active ? (
          <div className="text-center py-6">
            <MapPin className="w-12 h-12 text-dim mx-auto mb-3" />
            <p className="text-muted text-sm mb-2">Compartir ubicación en vivo</p>
            <p className="text-dim text-xs mb-4">El GPS se enviará cada 3s para tracking en tiempo real</p>
            <button
              onClick={() => vid ? setActive(true) : null}
              disabled={!vid}
              className={`px-6 py-3 rounded-xl font-semibold text-sm transition-all active:scale-[0.97] ${
                vid
                  ? "bg-accent text-zinc-950 hover:bg-accent-hover"
                  : "bg-elevated text-dim cursor-not-allowed"
              }`}
            >
              Iniciar GPS {plate && `— ${plate}`}
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm">
                <RefreshCw className="w-4 h-4 text-olive animate-spin" />
                <Truck className="w-4 h-4 text-muted" />
                {plate}
              </span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${
                status === "enviado" ? "bg-olive/10 text-olive" : status === "enviando..." ? "bg-brass/10 text-brass" : "bg-red-500/10 text-red-500"
              }`}>
                {status}
              </span>
            </div>

            {lastPos && (
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl bg-elevated p-3">
                  <p className="text-dim text-xs mb-1">Latitud</p>
                  <p className="font-mono">{lastPos.lat.toFixed(6)}</p>
                </div>
                <div className="rounded-xl bg-elevated p-3">
                  <p className="text-dim text-xs mb-1">Longitud</p>
                  <p className="font-mono">{lastPos.lng.toFixed(6)}</p>
                </div>
                <div className="rounded-xl bg-elevated p-3">
                  <p className="text-dim text-xs mb-1">Velocidad</p>
                  <p className="font-mono text-olive">{lastPos.speed.toFixed(1)} km/h</p>
                </div>
                <div className="rounded-xl bg-elevated p-3">
                  <p className="text-dim text-xs mb-1">Dirección</p>
                  <Navigation className="w-4 h-4 inline" /> {lastPos.heading.toFixed(0)}°
                </div>
              </div>
            )}

            <button
              onClick={() => setActive(false)}
              className="w-full py-2 rounded-xl border border-border text-muted text-sm hover:bg-elevated transition-all"
            >
              Detener GPS
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
