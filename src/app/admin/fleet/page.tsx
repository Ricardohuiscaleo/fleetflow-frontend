"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { apiGet } from "@/lib/api";
import dynamic from "next/dynamic";
import { Truck } from "lucide-react";

const MapView = dynamic(() => import("@/components/MapView"), { ssr: false });

interface Vehicle {
  id: number;
  plate: string;
  brand: string;
  model: string;
  lat: number;
  lng: number;
  speed: number;
  heading: number;
  active: boolean;
}

export default function FleetPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [selected, setSelected] = useState<Vehicle | null>(null);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    apiGet("/fleet", token).then((data) => {
      if (Array.isArray(data)) setVehicles(data);
    });
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const WS = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8080";
    const ws = new WebSocket(`${WS}/ws/live?token=${token}`);
    wsRef.current = ws;

    ws.onmessage = (e) => {
      try {
        const upd = JSON.parse(e.data);
        if (!upd.vehicle_id) return;
        setVehicles((prev) => {
          const idx = prev.findIndex((v) => v.id === upd.vehicle_id);
          if (idx === -1) return prev;
          const next = [...prev];
          next[idx] = {
            ...next[idx],
            lat: upd.lat,
            lng: upd.lng,
            speed: upd.speed,
            heading: upd.heading || 0,
          };
          return next;
        });
      } catch {}
    };

    ws.onclose = () => {
      setTimeout(() => {
        if (wsRef.current?.readyState === WebSocket.CLOSED) {
          wsRef.current = null;
        }
      }, 5000);
    };

    return () => ws.close();
  }, []);

  const handleVehicleClick = useCallback((v: any) => {
    const found = vehicles.find((ve) => ve.id === v.vehicle_id);
    if (found) setSelected(found);
  }, [vehicles]);

  const markers = vehicles
    .filter((v) => v.active && v.lat && v.lng)
    .map((v) => ({
      vehicle_id: v.id,
      plate: v.plate,
      lat: v.lat,
      lng: v.lng,
      speed: v.speed,
      heading: v.heading || 0,
    }));

  const totalActive = vehicles.filter((v) => v.active).length;

  return (
    <div className="h-[calc(100vh-80px)] flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Truck className="w-5 h-5" />
          Flota en Vivo
        </h1>
        <div className="flex gap-4 text-sm text-zinc-400">
          <span>Total: <strong className="text-white">{vehicles.length}</strong></span>
          <span>Activos: <strong className="text-emerald-400">{totalActive}</strong></span>
          <span>En movimiento: <strong className="text-blue-400">{vehicles.filter(v => v.speed > 0).length}</strong></span>
        </div>
      </div>

      <div className="flex-1 flex gap-4">
        <div className="flex-[3] relative rounded-2xl overflow-hidden border border-zinc-800">
          <MapView
            className="w-full h-full"
            vehicles={markers}
            onVehicleClick={handleVehicleClick}
          />
        </div>

        <div className="flex-1 space-y-2 overflow-y-auto">
          {vehicles
            .filter((v) => v.active)
            .sort((a, b) => b.speed - a.speed)
            .map((v) => (
              <button
                key={v.id}
                onClick={() => setSelected(v)}
                className={`w-full text-left rounded-xl border p-3 transition-all ${
                  selected?.id === v.id
                    ? "border-emerald-500 bg-emerald-500/10"
                    : "border-zinc-800 bg-zinc-900/50 hover:border-zinc-700"
                }`}
              >
                <p className="font-semibold text-sm">{v.plate}</p>
                <p className="text-xs text-zinc-400">{v.brand} {v.model}</p>
                <p className={`text-xs mt-1 ${v.speed > 0 ? "text-emerald-400" : "text-zinc-500"}`}>
                  {v.speed.toFixed(1)} km/h
                </p>
              </button>
            ))}
        </div>
      </div>

      {selected && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 rounded-2xl border border-zinc-700 bg-zinc-900 p-5 shadow-2xl w-80 z-[9999]">
          <div className="flex justify-between items-start mb-2">
            <div>
              <p className="font-bold text-lg">{selected.plate}</p>
              <p className="text-sm text-zinc-400">{selected.brand} {selected.model}</p>
            </div>
            <button onClick={() => setSelected(null)} className="text-zinc-500 hover:text-white text-lg leading-none">&times;</button>
          </div>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div><span className="text-zinc-500">Vel:</span> {selected.speed.toFixed(1)} km/h</div>
            <div><span className="text-zinc-500">Dir:</span> {(selected.heading || 0).toFixed(0)}°</div>
            <div className="col-span-2"><span className="text-zinc-500">Pos:</span> {selected.lat.toFixed(5)}, {selected.lng.toFixed(5)}</div>
          </div>
        </div>
      )}
    </div>
  );
}
