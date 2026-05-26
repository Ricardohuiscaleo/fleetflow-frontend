"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { apiGet } from "@/lib/api";
import dynamic from "next/dynamic";
import { Truck } from "lucide-react";

const MapView = dynamic(() => import("@/components/MapView"), { ssr: false });

export default function TrackPage() {
  const { code } = useParams();
  const [vehicle, setVehicle] = useState<any>(null);

  useEffect(() => {
    apiGet(`/tracking/${code}`).then(setVehicle);
  }, [code]);

  useEffect(() => {
    if (!vehicle?.vehicle_id) return;
    const WS = process.env.NEXT_PUBLIC_WS_URL || "ws://localhost:8080";
    const ws = new WebSocket(`${WS}/ws/vehicle/${vehicle.vehicle_id}`);
    ws.onmessage = (e) => {
      try {
        const upd = JSON.parse(e.data);
        if (upd.vehicle_id === vehicle.vehicle_id) {
          setVehicle((prev: any) => ({ ...prev, lat: upd.lat, lng: upd.lng, speed: upd.speed }));
        }
      } catch {}
    };
    return () => ws.close();
  }, [vehicle?.vehicle_id]);

  const marker = vehicle?.lat && vehicle?.lng
    ? { vehicle_id: vehicle.vehicle_id || 0, plate: vehicle.plate, lat: vehicle.lat, lng: vehicle.lng, speed: vehicle.speed || 0, heading: 0 }
    : null;

  return (
    <div className="min-h-screen bg-base flex flex-col">
      <div className="flex items-center gap-2 px-6 py-4 border-b border-border">
        <Truck className="w-5 h-5 text-accent" />
        <h1 className="text-lg font-bold">Tracking #{code}</h1>
      </div>

      {!vehicle ? (
        <div className="flex-1 flex items-center justify-center">
          <p className="text-dim">Cargando...</p>
        </div>
      ) : (
        <>
          <div className="flex-1 relative m-4 rounded-2xl overflow-hidden border border-border">
            {marker && <MapView className="w-full h-full" singleVehicle={marker} />}
          </div>

          <div className="px-6 py-4 border-t border-border">
            <div className="flex items-center justify-between max-w-lg mx-auto">
              <div>
                <p className="font-semibold text-lg">{vehicle.plate}</p>
                <p className="text-sm text-muted">{vehicle.brand} {vehicle.model}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted">Velocidad</p>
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
