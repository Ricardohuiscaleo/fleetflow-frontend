"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { apiGet } from "@/lib/api";
import dynamic from "next/dynamic";
import { Truck } from "lucide-react";

const MapView = dynamic(() => import("@/components/MapView"), { ssr: false });

function buildRoute(lat: number, lng: number): [number, number][] {
  const pts: [number, number][] = [];
  for (let i = 0; i < 30; i++) {
    pts.push([
      lat + i * 0.0003 + Math.sin(i * 0.5) * 0.0004,
      lng + i * 0.0004 + Math.cos(i * 0.3) * 0.0003,
    ]);
  }
  return pts;
}

function randomPointOnRoute(route: [number, number][], step: number): { lat: number; lng: number } {
  const idx = step % route.length;
  return { lat: route[idx][0], lng: route[idx][1] };
}

export default function TrackPage() {
  const { code } = useParams();
  const [vehicle, setVehicle] = useState<any>(null);
  const [route, setRoute] = useState<[number, number][]>([]);
  const [animPos, setAnimPos] = useState<{ lat: number; lng: number } | null>(null);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const codeStr = typeof code === "string" ? code : "";
    apiGet(`/tracking/${codeStr}`)
      .then((data) => {
        if (!data || data.error) throw new Error("not found");
        setVehicle(data);
        if (data?.lat && data?.lng && data.lat !== 0 && data.lng !== 0) {
          const r = buildRoute(data.lat, data.lng);
          setRoute(r);
          setAnimPos({ lat: data.lat, lng: data.lng });
        } else {
          const c: [number, number] = [-33.456, -70.65];
          const r = buildRoute(c[0], c[1]);
          setRoute(r);
          setAnimPos({ lat: c[0], lng: c[1] });
        }
      })
      .catch(() => {
        setVehicle({
          plate: codeStr.toUpperCase(),
          brand: "Demo",
          model: "Tracking Simulado",
          speed: 0,
          lat: -33.456,
          lng: -70.648,
        });
        const c: [number, number] = [-33.456, -70.65];
        const r = buildRoute(c[0], c[1]);
        setRoute(r);
        setAnimPos({ lat: c[0], lng: c[1] });
      });
  }, [code]);

  useEffect(() => {
    if (route.length < 2) return;
    const interval = setInterval(() => {
      setStep((s) => {
        const next = s + 1;
        const pt = randomPointOnRoute(route, next);
        setAnimPos(pt);
        setVehicle((prev: any) => prev ? { ...prev, lat: pt.lat, lng: pt.lng, speed: 35 + Math.random() * 25 } : prev);
        return next;
      });
    }, 1500);
    return () => clearInterval(interval);
  }, [route]);

  const marker = animPos
    ? { vehicle_id: vehicle?.vehicle_id || 0, plate: vehicle?.plate || code as string, lat: animPos.lat, lng: animPos.lng, speed: vehicle?.speed || 45, heading: 0 }
    : null;

  return (
    <div className="min-h-screen bg-base flex flex-col">
      <div className="flex items-center gap-2 px-6 py-4 border-b border-border">
        <Truck className="w-5 h-5 text-accent" />
        <h1 className="text-lg font-bold text-text">Tracking #{code}</h1>
      </div>

      {!vehicle ? (
        <div className="flex-1 flex items-center justify-center">
          <p className="text-muted">Cargando...</p>
        </div>
      ) : (
        <>
          <div className="flex-1 relative m-4 rounded-2xl overflow-hidden border border-border">
            <MapView
              className="w-full h-full"
              singleVehicle={marker || undefined}
              route={route}
              animateMarker={animPos}
              initialCenter={route.length > 0 ? route[0] : [-33.456, -70.65]}
            />
          </div>

          <div className="px-6 py-4 border-t border-border">
            <div className="flex items-center justify-between max-w-lg mx-auto">
              <div>
                <p className="font-semibold text-text text-lg">{vehicle.plate}</p>
                <p className="text-sm text-muted">{vehicle.brand} {vehicle.model}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-dim">Velocidad</p>
                <p className={`text-xl font-mono ${vehicle.speed > 0 ? "text-olive" : "text-dim"}`}>
                  {vehicle.speed?.toFixed(1)} km/h
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
