"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { apiGet } from "@/lib/api";

export default function TrackPage() {
  const { code } = useParams();
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    apiGet(`/tracking/${code}`).then(setData);
  }, [code]);

  return (
    <div className="min-h-screen bg-zinc-950 px-6 py-8">
      <h1 className="text-xl font-bold text-emerald-400 mb-6">Tracking #{code}</h1>
      {!data ? (
        <p className="text-zinc-500">Cargando...</p>
      ) : (
        <div className="max-w-lg">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 mb-4">
            <h2 className="text-lg font-semibold mb-2">{data.plate}</h2>
            <p className="text-sm text-zinc-400">{data.brand} {data.model}</p>
          </div>
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
            <p className="text-sm text-zinc-400 mb-2">Última posición</p>
            <p className="text-lg font-mono">
              {data.lat?.toFixed(4)}, {data.lng?.toFixed(4)}
            </p>
            <p className="text-sm text-zinc-500 mt-1">
              Velocidad: {data.speed?.toFixed(1)} km/h
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
