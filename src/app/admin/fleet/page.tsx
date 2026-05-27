"use client";

import { useCallback, useEffect, useRef, useState } from "react";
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
  driver_name?: string;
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

const STOPPED_THRESHOLD = 1;

export default function FleetPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [selected, setSelected] = useState<Vehicle | null>(null);
  const [filter, setFilter] = useState<"all" | "moving" | "stopped">("all");
  const mapRef = useRef<any>(null);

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

    let active = true;
    let deviceMap: Record<number, string> = {};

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

    loadDevices();
    poll();
    const interval = setInterval(poll, 3000);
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
  const moving = vehicles.filter((v) => v.speed > STOPPED_THRESHOLD).length;
  const stopped = totalActive - moving;

  const filteredVehicles = vehicles
    .filter((v) => v.active)
    .filter((v) => {
      if (filter === "moving") return v.speed > STOPPED_THRESHOLD;
      if (filter === "stopped") return v.speed <= STOPPED_THRESHOLD;
      return true;
    })
    .sort((a, b) => b.speed - a.speed);

  const chipCls = (f: typeof filter) =>
    `text-sm font-medium px-4 py-1.5 rounded-full shadow-sm transition-colors border ${
      filter === f
        ? "bg-[#a37f2d]/10 border-[#a37f2d] text-[#a37f2d]"
        : "bg-white hover:bg-gray-50 border-gray-200 text-gray-600"
    }`;

  return (
    <div className="relative w-full h-[calc(100vh-101px)] overflow-hidden rounded-2xl">
      <MapView
        className="absolute inset-0 w-full h-full"
        vehicles={markers}
        onVehicleClick={handleVehicleClick}
        light
        onMapReady={(m) => { mapRef.current = m; }}
      />

      <div className="absolute inset-0 pointer-events-none z-20">
        <div className="flex justify-between items-start p-4">
          <div className="flex flex-col gap-2">
            <div className="pointer-events-auto bg-white rounded-full shadow-lg w-[400px] h-12 flex items-center px-4">
              <button className="p-2 hover:bg-gray-100 rounded-full text-gray-600 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                </svg>
              </button>
              <input type="text" placeholder="Buscar patente, conductor o ruta" className="flex-1 border-none focus:outline-none px-3 text-[15px] text-gray-800 placeholder-gray-500 bg-transparent" />
              <button className="p-2 hover:bg-gray-100 rounded-full text-gray-600 transition-colors">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
                </svg>
              </button>
            </div>

            <div className="pointer-events-auto flex gap-2 pl-2 mt-1">
              <button onClick={() => setFilter("all")} className={chipCls("all")}>
                <span className={`w-2 h-2 rounded-full inline-block mr-1.5 ${filter === "all" ? "bg-[#a37f2d]" : "bg-gray-400"}`}></span>
                Todos ({totalActive})
              </button>
              <button onClick={() => setFilter("moving")} className={chipCls("moving")}>
                <span className="w-2 h-2 rounded-full bg-green-500 inline-block mr-1.5"></span>
                En ruta ({moving})
              </button>
              <button onClick={() => setFilter("stopped")} className={chipCls("stopped")}>
                <span className="w-2 h-2 rounded-full bg-red-500 inline-block mr-1.5"></span>
                Detenidos ({stopped})
              </button>
            </div>
          </div>

          <div className="pointer-events-auto flex items-center gap-4">
            <button className="bg-white p-2.5 rounded-full shadow-lg hover:bg-gray-50 text-gray-700 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 018 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
              </svg>
            </button>
            <div className="bg-white shadow-lg rounded-full p-1 flex items-center gap-2 pr-4 cursor-pointer hover:bg-gray-50 transition-colors">
              <img src="https://ui-avatars.com/api/?name=Admin&background=a37f2d&color=fff" alt="Perfil" className="w-8 h-8 rounded-full" />
              <span className="text-sm font-medium text-gray-700">Admin</span>
            </div>
          </div>
        </div>

        <div className="pointer-events-auto bg-white w-[400px] h-[calc(100%-160px)] ml-4 rounded-xl shadow-lg flex flex-col overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-white z-10 shrink-0">
            <h2 className="font-semibold text-gray-800 text-lg">Resumen de Flota</h2>
            <span className="text-xs font-bold text-[#a37f2d] bg-[#a37f2d]/10 px-2 py-1 rounded">{totalActive} ACTIVOS</span>
          </div>

          <div className="flex-1 overflow-y-auto min-h-0">
            {filteredVehicles.map((v) => {
              const isMoving = v.speed > STOPPED_THRESHOLD;
              return (
                <div
                  key={v.id}
                  onClick={() => setSelected(v)}
                  className={`p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors relative ${
                    selected?.id === v.id ? "bg-gray-50" : ""
                  }`}
                >
                  <div className={`absolute left-0 top-0 bottom-0 w-1 ${isMoving ? "bg-green-500" : "bg-red-500"}`}></div>
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-bold text-gray-900 text-base">{v.plate}</h3>
                      <p className="text-xs text-gray-500">{v.brand} {v.model}</p>
                    </div>
                    {isMoving ? (
                      <span className="text-xs font-bold text-green-600 bg-green-100 px-2 py-1 rounded-full flex items-center gap-1 shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                        {v.speed.toFixed(1)} km/h
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-red-600 bg-red-100 px-2 py-1 rounded-full flex items-center gap-1 shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                        Detenido
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600 mt-3">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-gray-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span className="truncate">{v.lat.toFixed(4)}, {v.lng.toFixed(4)}</span>
                  </div>
                  {v.driver_name && (
                    <div className="flex items-center gap-2 text-xs text-gray-500 mt-2">
                      <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      <span>Cond: {v.driver_name}</span>
                    </div>
                  )}
                </div>
              );
            })}
            {filteredVehicles.length === 0 && (
              <div className="p-8 text-center text-gray-400 text-sm">Sin vehículos activos</div>
            )}
          </div>
        </div>

        <div className="pointer-events-auto absolute bottom-8 right-6 flex flex-col gap-3">
          <button className="bg-white w-10 h-10 rounded-xl shadow-lg flex items-center justify-center hover:bg-gray-50 text-gray-700 transition-colors">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
            </svg>
          </button>
          <div className="bg-white rounded-xl shadow-lg flex flex-col overflow-hidden">
            <button onClick={() => mapRef.current?.zoomIn()} className="w-10 h-10 flex items-center justify-center hover:bg-gray-50 text-gray-700 border-b border-gray-100 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
            </button>
            <button onClick={() => mapRef.current?.zoomOut()} className="w-10 h-10 flex items-center justify-center hover:bg-gray-50 text-gray-700 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 12h-15" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {selected && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 rounded-2xl bg-white shadow-xl border border-gray-100 p-5 w-80 z-30">
          <div className="flex justify-between items-start mb-2">
            <div>
              <p className="font-bold text-lg text-gray-900">{selected.plate}</p>
              <p className="text-sm text-gray-500">{selected.brand} {selected.model}</p>
            </div>
            <button onClick={() => setSelected(null)} className="text-gray-400 hover:text-gray-600 text-lg leading-none">&times;</button>
          </div>
          <div className="grid grid-cols-2 gap-2 text-sm text-gray-700">
            <div><span className="text-gray-400">Vel:</span> {selected.speed.toFixed(1)} km/h</div>
            <div><span className="text-gray-400">Dir:</span> {(selected.heading || 0).toFixed(0)}°</div>
            <div className="col-span-2"><span className="text-gray-400">Pos:</span> {selected.lat.toFixed(5)}, {selected.lng.toFixed(5)}</div>
          </div>
        </div>
      )}
    </div>
  );
}
