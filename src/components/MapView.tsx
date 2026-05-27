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
  light?: boolean;
  onMapReady?: (map: any) => void;
}

const OCHRE = "#a37f2d";
const OLIVE = "#7a9a3a";
const DARK_TILES = "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";
const LIGHT_TILES = "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";
const SUBDOMAINS = ["a", "b", "c"];
const GOOGLE_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";

function preloadTiles(
  center: [number, number],
  zoom: number,
  tilesUrl: string,
) {
  const earthRadius = 6378137;
  const tileSize = 256;
  const lon = (center[1] + 180) / 360;
  const latRad = (center[0] * Math.PI) / 180;
  const lat = (1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2;
  const cntX = Math.floor(lon * Math.pow(2, zoom));
  const cntY = Math.floor(lat * Math.pow(2, zoom));
  const range = 2;

  for (const z of [zoom - 1, zoom, zoom + 1]) {
    if (z < 2 || z > 18) continue;
    const scale = Math.pow(2, z - zoom);
    const zCntX = Math.floor(cntX * scale);
    const zCntY = Math.floor(cntY * scale);
    const r = Math.ceil(range * scale) + 1;
    for (let dx = -r; dx <= r; dx++) {
      for (let dy = -r; dy <= r; dy++) {
        const x = (((zCntX + dx) % Math.pow(2, z)) + Math.pow(2, z)) % Math.pow(2, z);
        const y = (((zCntY + dy) % Math.pow(2, z)) + Math.pow(2, z)) % Math.pow(2, z);
        const sub = SUBDOMAINS[Math.abs(x + y) % SUBDOMAINS.length];
        const img = new Image();
        img.src = tilesUrl.replace("{s}", sub).replace("{z}", String(z)).replace("{x}", String(x)).replace("{y}", String(y));
      }
    }
  }
}

export default function MapView({
  initialCenter = [-33.456, -70.65],
  className = "",
  onVehicleClick,
  singleVehicle,
  vehicles,
  route,
  animateMarker,
  light = false,
  onMapReady,
}: MapViewProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersLayerRef = useRef<any>(null);
  const routeLayerRef = useRef<any>(null);
  const animMarkerRef = useRef<any>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || mapInstanceRef.current) return;

    let cancelled = false;

    async function loadGoogleMaps(timeout = 6000): Promise<void> {
      if ((window as any).google?.maps) return;
      const existing = document.querySelector(
        'script[src*="maps.googleapis.com/maps/api/js"]'
      );
      if (existing) {
        await Promise.race([
          new Promise<void>((resolve) => {
            const check = setInterval(() => {
              if ((window as any).google?.maps) {
                clearInterval(check);
                resolve();
              }
            }, 100);
          }),
          new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), timeout)),
        ]);
        return;
      }
      await Promise.race([
        new Promise<void>((resolve, reject) => {
          const s = document.createElement("script");
          s.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_KEY}`;
          s.async = true;
          s.onload = () => resolve();
          s.onerror = () => reject(new Error("Google Maps script failed"));
          document.head.appendChild(s);
        }),
        new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), timeout)),
      ]);
    }

    async function init() {
      try {
        const L = await import("leaflet");
        await import("leaflet/dist/leaflet.css");

        if (cancelled || !mapRef.current) return;

        const tileUrl = light ? LIGHT_TILES : DARK_TILES;
        preloadTiles(initialCenter, 12, tileUrl);

        delete (L.Icon.Default.prototype as any)._getIconUrl;

        const map = L.map(mapRef.current, {
          center: initialCenter,
          zoom: 12,
          zoomControl: true,
          attributionControl: false,
        });

        let useGoogleMaps = false;
        if (GOOGLE_KEY) {
          try {
            await loadGoogleMaps();
            // @ts-expect-error - no types
            const GoogleMutant = (await import("leaflet.gridlayer.googlemutant")).default;
            const mutant = new GoogleMutant({ type: "roadmap", maxZoom: 20 });
            map.addLayer(mutant);
            useGoogleMaps = true;
          } catch {
            // fallback to CartoDB
          }
        }

        if (!useGoogleMaps) {
          L.tileLayer(tileUrl, {
            attribution: "&copy; OSM",
            maxZoom: 18,
            minZoom: 4,
            detectRetina: false,
            updateWhenZooming: false,
            keepBuffer: 4,
          }).addTo(map);
        }

        markersLayerRef.current = L.layerGroup().addTo(map);
        routeLayerRef.current = L.layerGroup().addTo(map);
        mapInstanceRef.current = map;
        onMapReady?.(map);
        setReady(true);
      } catch (e) {
        // init failed, show fallback
        setReady(true);
      }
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
        const color = light ? OCHRE : single ? OCHRE : OLIVE;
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
      <div ref={mapRef} className="w-full h-full" style={{ background: light ? "#f0f0f0" : "#2b1f18" }} />
      {!ready && (
        <div className="absolute inset-0 flex items-center justify-center bg-base/80 rounded-xl">
          <p className="text-muted text-sm">Cargando mapa...</p>
        </div>
      )}
    </div>
  );
}
