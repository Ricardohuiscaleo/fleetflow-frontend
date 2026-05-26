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

interface MapViewProps {
  initialCenter?: [number, number];
  className?: string;
  onVehicleClick?: (v: VehicleMarker) => void;
  singleVehicle?: VehicleMarker;
  vehicles?: VehicleMarker[];
  route?: [number, number][];
  animateMarker?: { lat: number; lng: number } | null;
}

const OCHRE = "#e07a1a";
const OLIVE = "#7a9a3a";

export default function MapView({
  initialCenter = [-33.456, -70.65],
  className = "",
  onVehicleClick,
  singleVehicle,
  vehicles,
  route,
  animateMarker,
}: MapViewProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersLayerRef = useRef<any>(null);
  const routeLayerRef = useRef<any>(null);
  const animMarkerRef = useRef<any>(null);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || mapInstanceRef.current) return;

    let cancelled = false;
    async function init() {
      const L = await import("leaflet");
      await import("leaflet/dist/leaflet.css");

      if (cancelled || !mapRef.current) return;

      delete (L.Icon.Default.prototype as any)._getIconUrl;

      const map = L.map(mapRef.current, {
        center: initialCenter,
        zoom: 12,
        zoomControl: true,
        attributionControl: false,
      });

      const tiles = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: "&copy; <a href='https://www.openstreetmap.org/copyright'>OSM</a>",
        maxZoom: 18,
        minZoom: 4,
        detectRetina: false,
        updateWhenZooming: false,
        keepBuffer: 4,
        tileCache: 100,
      }).addTo(map);

      tiles.on("loading", () => setLoading(true));
      tiles.on("load", () => setLoading(false));

      markersLayerRef.current = L.layerGroup().addTo(map);
      routeLayerRef.current = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;
      setReady(true);
    }

    init();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!ready || !routeLayerRef.current) return;
    const L = (window as any).L;
    if (!L) return;
    const layer = routeLayerRef.current;
    layer.clearLayers();

    if (route && route.length > 1) {
      L.polyline(route, { color: OCHRE, weight: 3, opacity: 0.6 }).addTo(layer);
    }
  }, [ready, route]);

  useEffect(() => {
    if (!ready || !routeLayerRef.current) return;
    const L = (window as any).L;
    if (!L) return;
    const layer = routeLayerRef.current;

    if (animMarkerRef.current) {
      layer.removeLayer(animMarkerRef.current);
      animMarkerRef.current = null;
    }

    if (animateMarker) {
      animMarkerRef.current = L.circleMarker([animateMarker.lat, animateMarker.lng], {
        radius: 6,
        color: OCHRE,
        fillColor: OCHRE,
        fillOpacity: 1,
        weight: 3,
      }).addTo(layer);
    }
  }, [ready, animateMarker]);

  const updateMarkers = useCallback(
    (items: VehicleMarker[], single?: boolean) => {
      const map = mapInstanceRef.current;
      if (!map || !markersLayerRef.current) return;
      const L = (window as any).L;
      if (!L) return;
      const layer = markersLayerRef.current;
      layer.clearLayers();

      if (items.length === 0) return;

      const bounds = L.latLngBounds();
      for (const v of items) {
        const color = single ? OCHRE : OLIVE;
        const size = single ? 14 : 24;
        const html = single
          ? `<div style="background:${color};width:${size}px;height:${size}px;border-radius:50%;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.4)"></div>`
          : `<div style="background:${color};width:${size}px;height:${size}px;border-radius:50%;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,.4);display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;color:#fff">${v.plate.slice(0, 3)}</div>`;

        const icon = L.divIcon({
          className: "",
          html,
          iconSize: [size, size],
          iconAnchor: [size / 2, size / 2],
        });

        const marker = L.marker([v.lat, v.lng], { icon })
          .addTo(layer)
          .bindTooltip(
            `<strong>${v.plate}</strong><br/>${v.speed.toFixed(1)} km/h`,
            { direction: "top", offset: [0, -16] },
          );

        if (onVehicleClick) marker.on("click", () => onVehicleClick(v));
        bounds.extend([v.lat, v.lng]);
      }

      if (!single && items.length > 1) {
        map.fitBounds(bounds, { padding: [50, 50] });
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
      <div ref={mapRef} className="w-full h-full rounded-xl" style={{ background: "#2b1f18" }} />
      {loading && (
        <div className="absolute top-3 right-3 z-[1000]">
          <div className="w-2 h-2 rounded-full bg-accent animate-pulse" />
        </div>
      )}
      {!ready && (
        <div className="absolute inset-0 flex items-center justify-center bg-base/80 rounded-xl">
          <p className="text-muted text-sm">Cargando mapa...</p>
        </div>
      )}
    </div>
  );
}
