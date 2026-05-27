"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface VehicleMarker {
  vehicle_id: number;
  plate: string;
  lat: number;
  lng: number;
  speed: number;
  heading: number;
}

interface FleetMapViewProps {
  vehicles: VehicleMarker[];
  onVehicleClick?: (v: VehicleMarker) => void;
  onMapReady?: (map: google.maps.Map) => void;
  initialCenter?: [number, number];
}

const GOOGLE_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";

function loadGoogleMaps(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (typeof google !== "undefined" && google.maps) {
      resolve();
      return;
    }
    const existing = document.querySelector('script[src*="maps.googleapis.com/maps/api/js"]');
    if (existing) {
      const check = setInterval(() => {
        if (typeof google !== "undefined" && google.maps) {
          clearInterval(check);
          resolve();
        }
      }, 100);
      setTimeout(() => reject(new Error("timeout")), 10000);
      return;
    }
    const s = document.createElement("script");
    s.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_KEY}&libraries=marker`;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Google Maps script load failed"));
    document.head.appendChild(s);
  });
}

export default function FleetMapView({
  vehicles,
  onVehicleClick,
  onMapReady,
  initialCenter = [-33.456, -70.65],
}: FleetMapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.marker.AdvancedMarkerElement[]>([]);
  const [ready, setReady] = useState(false);

  const createMarker = useCallback(
    (v: VehicleMarker, map: google.maps.Map) => {
      const { AdvancedMarkerElement, PinElement } = (google.maps as any).marker;
      const pin = new PinElement({
        background: "#a37f2d",
        borderColor: "#ffffff",
        glyph: v.plate.slice(0, 3),
        glyphColor: "#ffffff",
        scale: 1.2,
      });
      const marker = new AdvancedMarkerElement({
        position: { lat: v.lat, lng: v.lng },
        map,
        content: pin.element,
        title: `${v.plate} - ${v.speed.toFixed(1)} km/h`,
      });
      if (onVehicleClick) {
        marker.addListener("click", () => onVehicleClick(v));
      }
      return marker;
    },
    [onVehicleClick],
  );

  useEffect(() => {
    if (!GOOGLE_KEY) return;
    let cancelled = false;

    loadGoogleMaps()
      .then(() => {
        if (cancelled || !containerRef.current) return;
        const map = new google.maps.Map(containerRef.current, {
          center: { lat: initialCenter[0], lng: initialCenter[1] },
          zoom: 12,
          mapId: "fleetflow_map",
          disableDefaultUI: false,
          zoomControl: true,
          mapTypeControl: false,
          streetViewControl: false,
          fullscreenControl: false,
        });
        mapRef.current = map;
        onMapReady?.(map);
        setReady(true);
      })
      .catch(() => setReady(true));

    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!ready || !mapRef.current) return;
    const map = mapRef.current;

    // clear old markers
    for (const m of markersRef.current) {
      m.map = null;
    }
    markersRef.current = [];

    if (vehicles.length === 0) return;

    const bounds = new google.maps.LatLngBounds();
    for (const v of vehicles) {
      if (!v.lat || !v.lng) continue;
      const marker = createMarker(v, map);
      markersRef.current.push(marker);
      bounds.extend({ lat: v.lat, lng: v.lng });
    }

    if (vehicles.length > 1) {
      map.fitBounds(bounds, { top: 100, bottom: 100, left: 420, right: 100 });
    } else if (vehicles.length === 1) {
      map.setCenter({ lat: vehicles[0].lat, lng: vehicles[0].lng });
      map.setZoom(15);
    }
  }, [ready, vehicles, createMarker]);

  return (
    <div ref={containerRef} className="relative w-full h-full" style={{ background: "#f0f0f0" }}>
      {!ready && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/80 z-10">
          <p className="text-gray-500 text-sm">Cargando mapa...</p>
        </div>
      )}
    </div>
  );
}
