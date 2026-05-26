"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { MapPin, Navigation } from "lucide-react";

interface VehicleMarker {
  vehicle_id: number;
  plate: string;
  lat: number;
  lng: number;
  speed: number;
  heading: number;
}

interface MapViewProps {
  initialCenter?: [number, number];
  className?: string;
  onVehicleClick?: (v: VehicleMarker) => void;
  singleVehicle?: VehicleMarker;
  vehicles?: VehicleMarker[];
}

export default function MapView({
  initialCenter = [-33.456, -70.65],
  className = "",
  onVehicleClick,
  singleVehicle,
  vehicles,
}: MapViewProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const leafletRef = useRef<any>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersLayerRef = useRef<any>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || mapInstanceRef.current) return;

    let cancelled = false;
    async function init() {
      const L = await import("leaflet");
      await import("leaflet/dist/leaflet.css");

      if (cancelled || !mapRef.current) return;

      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      const map = L.map(mapRef.current, {
        center: initialCenter,
        zoom: 12,
        zoomControl: true,
      });

      L.tileLayer("https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png", {
        attribution: "&copy; <a href='https://www.openstreetmap.org/copyright'>OSM</a> &copy; <a href='https://carto.com'>CARTO</a>",
        className: "map-ochre",
        maxZoom: 19,
      }).addTo(map);

      markersLayerRef.current = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;
      setReady(true);
    }

    init();
    return () => {
      cancelled = true;
    };
  }, []);

  const updateMarkers = useCallback(
    (items: VehicleMarker[], single?: boolean) => {
      const L = leafletRef.current;
      if (!L || !markersLayerRef.current) return;
      const layer = markersLayerRef.current;
      layer.clearLayers();

      if (items.length === 0) return;

      const bounds = L.latLngBounds();
      for (const v of items) {
        const icon = single
          ? L.divIcon({
              className: "",
              html: `<div style="background:#e07a1a;width:14px;height:14px;border-radius:50%;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.4)"></div>`,
              iconSize: [14, 14],
              iconAnchor: [7, 7],
            })
          : L.divIcon({
              className: "",
              html: `<div style="background:#7a9a3a;width:24px;height:24px;border-radius:50%;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;color:#fff">${v.plate.slice(0, 3)}</div>`,
              iconSize: [24, 24],
              iconAnchor: [12, 12],
            });

        const marker = L.marker([v.lat, v.lng], { icon, rotationAngle: v.heading || 0 })
          .addTo(layer)
          .bindTooltip(
            `<strong>${v.plate}</strong><br/>${v.speed.toFixed(1)} km/h`,
            { direction: "top", offset: [0, -16] },
          );

        if (onVehicleClick) {
          marker.on("click", () => onVehicleClick(v));
        }

        bounds.extend([v.lat, v.lng]);
      }

      if (!single && items.length > 1) {
        mapInstanceRef.current?.fitBounds(bounds, { padding: [50, 50] });
      }
    },
    [onVehicleClick],
  );

  useEffect(() => {
    if (!ready) return;
    if (singleVehicle) {
      updateMarkers([singleVehicle], true);
      mapInstanceRef.current?.setView([singleVehicle.lat, singleVehicle.lng], 15);
    } else if (vehicles && vehicles.length > 0) {
      updateMarkers(vehicles);
    }
  }, [ready, singleVehicle, vehicles, updateMarkers]);

  return (
    <div className={`relative ${className}`}>
      <div ref={mapRef} className="w-full h-full rounded-xl" />
      {!ready && (
        <div className="absolute inset-0 flex items-center justify-center bg-zinc-950/80 rounded-xl">
          <p className="text-zinc-500 text-sm">Cargando mapa...</p>
        </div>
      )}
    </div>
  );
}
