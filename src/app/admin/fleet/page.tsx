"use client";

import { useCallback, useEffect, useState } from "react";
import { apiGet } from "@/lib/api";
import dynamic from "next/dynamic";
import { Truck } from "lucide-react";
import { safeJson } from "@/lib/utils";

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
  traccar_device_id: number | null;
}

interface TraccarPos {
  id: number;
  deviceId: number;
  latitude: number;
  longitude: number;
  speed: number;
  course: number;
  fixTime: string;
}

interface TraccarDevice {
  id: number;
  name: string;
  uniqueId: string;
}

export default function FleetPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [selected, setSelected] = useState<Vehicle | null>(null);

  // fetch vehicle list once
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    apiGet("/fleet", token).then((data) => {
      if (Array.isArray(data)) setVehicles(data);
    });
  }, []);

  // poll Traccar positions every 3s, merge by traccar_device_id
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    let active = true;
    let deviceMap: Record<number, string> = {};

    // also fetch devices to get name mapping
    const API = process.env.NEXT_PUBLIC_API_URL || "/api";
    const loadDevices = async () => {
      try {
        const raw = await fetch(`${API}/traccar/devices`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const devices: TraccarDevice[] = await safeJson(raw);
        if (Array.isArray(devices)) {
          const map: Record<number, string> = {};
          for (const d of devices) map[d.id] = d.name;
          deviceMap = map;
        }
      } catch {}
    };

    const poll = async () => {
      if (!active) return;
      try {
        const raw = await fetch(`${API}/traccar/positions`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const positions: TraccarPos[] = await safeJson(raw);
        if (!Array.isArray(positions) || positions.length === 0) return;

        // build map deviceId → latest position
        const posMap: Record<number, TraccarPos> = {};
        for (const p of positions) {
          const existing = posMap[p.deviceId];
          if (!existing || p.fixTime > existing.fixTime) {
            posMap[p.deviceId] = p;
          }
        }

        setVehicles((prev) => {
          return prev.map((v) => {
            if (!v.traccar_device_id) return v;
            const pos = posMap[v.traccar_device_id];
            if (!pos) return v;
            return {
              ...v,
              lat: pos.latitude,
              lng: pos.longitude,
              speed: pos.speed || 0,
              heading: pos.course || 0,
            };
          });
        });
      } catch {}
    };

    // initial load
    loadDevices();
    poll();

    const interval = setInterval(() => {
      poll();
    }, 3000);

    const deviceInterval = setInterval(loadDevices, 30000);

    return () => {
      active = false;
      clearInterval(interval);
      clearInterval(deviceInterval);
    };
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
  const moving = vehicles.filter((v) => v.speed > 0).length;

  return (
    <div className="h-[calc(100vh-80px)] flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Truck className="w-5 h-5" />
          Flota en Vivo
        </h1>
        <div className="flex gap-4 text-sm text-muted">
          <span>Total: <strong className="text-text">{vehicles.length}</strong></span>
          <span>Activos: <strong className="text-olive">{totalActive}</strong></span>
          <span>En movimiento: <strong className="text-sky">{moving}</strong></span>
        </div>
      </div>

      <div className="flex-1 flex gap-4">
        <div className="flex-[3] relative rounded-2xl overflow-hidden border border-border">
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
                    ? "border-accent bg-accent/10"
                    : "border-border bg-card hover:border-zinc-700"
                }`}
              >
                <p className="font-semibold text-sm">{v.plate}</p>
                <p className="text-xs text-muted">{v.brand} {v.model}</p>
                <p className={`text-xs mt-1 ${v.speed > 0 ? "text-olive" : "text-dim"}`}>
                  {v.speed.toFixed(1)} km/h
                </p>
              </button>
            ))}
        </div>
      </div>

      {selected && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 rounded-2xl border border-border bg-card p-5 shadow-2xl w-80 z-[9999]">
          <div className="flex justify-between items-start mb-2">
            <div>
              <p className="font-bold text-lg">{selected.plate}</p>
              <p className="text-sm text-muted">{selected.brand} {selected.model}</p>
            </div>
            <button onClick={() => setSelected(null)} className="text-dim hover:text-text text-lg leading-none">&times;</button>
          </div>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div><span className="text-dim">Vel:</span> {selected.speed.toFixed(1)} km/h</div>
            <div><span className="text-dim">Dir:</span> {(selected.heading || 0).toFixed(0)}°</div>
            <div className="col-span-2"><span className="text-dim">Pos:</span> {selected.lat.toFixed(5)}, {selected.lng.toFixed(5)}</div>
          </div>
        </div>
      )}
    </div>
  );
}
