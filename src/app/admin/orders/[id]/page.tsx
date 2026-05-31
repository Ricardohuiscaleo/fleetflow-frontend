"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Camera, PenLine, MapPin, Phone, User, Truck } from "lucide-react";

interface Order {
  id: number;
  vehicle_id: number | null;
  driver_id: number | null;
  status: string;
  origin_address: string | null;
  dest_address: string | null;
  origin_lat: number | null;
  origin_lng: number | null;
  dest_lat: number | null;
  dest_lng: number | null;
  client_name: string | null;
  client_phone: string | null;
  notes: string | null;
  pod_signature: string | null;
  pod_photo: string | null;
  delivered_at: string | null;
  created_at: string;
}

const statusOpts = ["assigned", "picked_up", "in_transit", "delivered", "cancelled"] as const;

const statusColors: Record<string, string> = {
  assigned: "bg-blue-100 text-blue-700",
  picked_up: "bg-amber-100 text-amber-700",
  in_transit: "bg-indigo-100 text-indigo-700",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-gray-100 text-gray-500",
};

const statusLabels: Record<string, string> = {
  assigned: "Asignada", picked_up: "Recogida", in_transit: "En tránsito",
  delivered: "Entregada", cancelled: "Cancelada",
};

const API = typeof window !== "undefined" ? (process.env.NEXT_PUBLIC_API_URL || "/api") : "/api";

function getToken() {
  if (typeof window === "undefined") return "";
  return localStorage.getItem("token") || "";
}

async function api(path: string, opts?: RequestInit) {
  const r = await fetch(`${API}${path}`, {
    ...opts,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}`, ...opts?.headers },
  });
  return r.json();
}

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [signData, setSignData] = useState("");
  const [photoData, setPhotoData] = useState("");
  const [showPod, setShowPod] = useState(false);
  const [newStatus, setNewStatus] = useState("");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [podSubmitting, setPodSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    api(`/orders/${id}`).then((data) => {
      if (data.id) setOrder(data);
    }).finally(() => setLoading(false));
  }, [id]);

  const handleStatusChange = async (s: string) => {
    setNewStatus(s);
    const updated = await api(`/orders/${id}`, {
      method: "PATCH", body: JSON.stringify({ status: s }),
    });
    if (updated.id) setOrder(updated);
  };

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    if (!canvasRef.current) return;
    const ctx = canvasRef.current.getContext("2d")!;
    setIsDrawing(true);
    const pos = getPos(e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext("2d")!;
    const pos = getPos(e);
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#1c1917";
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  };

  const stopDrawing = () => setIsDrawing(false);

  const getPos = (e: React.MouseEvent | React.TouchEvent) => {
    if (!canvasRef.current) return { x: 0, y: 0 };
    const rect = canvasRef.current.getBoundingClientRect();
    if ("touches" in e) {
      return { x: e.touches[0].clientX - rect.left, y: e.touches[0].clientY - rect.top };
    }
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const clearSignature = () => {
    if (!canvasRef.current) return;
    canvasRef.current.getContext("2d")!.clearRect(0, 0, 400, 200);
    setSignData("");
  };

  const saveSignature = () => {
    if (!canvasRef.current) return;
    setSignData(canvasRef.current.toDataURL());
  };

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhotoData(reader.result as string);
    reader.readAsDataURL(file);
  };

  const submitPOD = async () => {
    if (!order) return;
    setPodSubmitting(true);
    const updated = await api(`/orders/${id}/pod`, {
      method: "POST",
      body: JSON.stringify({
        status: "delivered",
        pod_signature: signData || null,
        pod_photo: photoData || null,
      }),
    });
    if (updated.id) {
      setOrder(updated);
      setShowPod(false);
    }
    setPodSubmitting(false);
  };

  if (loading) return <div className="h-48 rounded-2xl bg-gray-100 animate-pulse" />;
  if (!order) return <div className="text-center py-16 text-gray-400 text-sm">Orden no encontrada</div>;

  return (
    <div className="space-y-4 max-w-2xl">
      <button onClick={() => router.back()} className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Volver
      </button>

      <div className="rounded-2xl border border-gray-200 bg-white p-5 space-y-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h1 className="text-lg font-bold text-gray-900">Orden #{order.id}</h1>
            <p className="text-xs text-gray-400 mt-0.5">{new Date(order.created_at).toLocaleString("es-CL")}</p>
          </div>
          <span className={`shrink-0 text-xs font-semibold px-3 py-1.5 rounded-full ${statusColors[order.status]}`}>
            {statusLabels[order.status]}
          </span>
        </div>

        <div className="space-y-2">
          <label className="text-xs text-gray-500 font-medium">Cambiar estado</label>
          <div className="flex flex-wrap gap-1.5">
            {statusOpts.map((s) => (
              <button key={s} onClick={() => handleStatusChange(s)}
                disabled={s === order.status}
                className={`text-xs px-3 py-1.5 rounded-full border transition-all active:scale-[0.97] ${
                  s === order.status
                    ? "border-[#a37f2d] bg-[#a37f2d]/10 text-[#a37f2d] font-semibold"
                    : "border-gray-200 text-gray-500 hover:border-gray-400"
                }`}
              >
                {statusLabels[s]}
              </button>
            ))}
          </div>
        </div>

        {order.client_name && (
          <div className="flex items-center gap-3 text-sm">
            <User className="w-4 h-4 text-gray-400 shrink-0" />
            <div>
              <p className="text-gray-900 font-medium">{order.client_name}</p>
              {order.client_phone && (
                <a href={`tel:${order.client_phone}`} className="text-gray-500 flex items-center gap-1 mt-0.5 hover:text-[#a37f2d]">
                  <Phone className="w-3 h-3" /> {order.client_phone}
                </a>
              )}
            </div>
          </div>
        )}

        {order.origin_address && (
          <div className="flex items-start gap-3 text-sm">
            <MapPin className="w-4 h-4 text-gray-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs text-gray-500 font-medium">Origen</p>
              <p className="text-gray-800">{order.origin_address}</p>
            </div>
          </div>
        )}

        {order.dest_address && (
          <div className="flex items-start gap-3 text-sm">
            <MapPin className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs text-gray-500 font-medium">Destino</p>
              <p className="text-gray-800">{order.dest_address}</p>
            </div>
          </div>
        )}

        {order.notes && (
          <div className="text-sm text-gray-600 bg-gray-50 rounded-xl p-3">{order.notes}</div>
        )}

        {order.delivered_at && (
          <p className="text-xs text-green-600 font-medium">
            ✓ Entregado {new Date(order.delivered_at).toLocaleString("es-CL")}
          </p>
        )}

        {order.pod_signature && (
          <div>
            <p className="text-xs text-gray-500 font-medium mb-1">Firma POD</p>
            <img src={order.pod_signature} alt="signature" className="h-20 rounded-lg border border-gray-200 bg-white" />
          </div>
        )}

        {order.pod_photo && (
          <div>
            <p className="text-xs text-gray-500 font-medium mb-1">Foto POD</p>
            <img src={order.pod_photo} alt="pod" className="h-32 rounded-lg border border-gray-200 object-cover" />
          </div>
        )}

        {order.status !== "delivered" && order.status !== "cancelled" && (
          <button onClick={() => setShowPod(true)}
            className="w-full py-3 bg-[#a37f2d] text-white rounded-xl text-sm font-semibold hover:bg-[#b88f3d] transition-all active:scale-[0.97] flex items-center justify-center gap-2"
          >
            <PenLine className="w-4 h-4" /> Completar POD
          </button>
        )}
      </div>

      {showPod && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-end sm:items-center justify-center p-4" onClick={() => setShowPod(false)}>
          <div className="bg-white rounded-2xl w-full max-w-md p-5 space-y-4 max-h-[90vh] overflow-auto" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-gray-900">Proof of Delivery</h2>

            <div>
              <p className="text-xs text-gray-500 font-medium mb-2">Firma del cliente</p>
              <canvas ref={canvasRef} width={400} height={200}
                className="w-full h-32 rounded-xl border-2 border-dashed border-gray-300 bg-white touch-none"
                onMouseDown={startDrawing} onMouseMove={draw} onMouseUp={stopDrawing} onMouseLeave={stopDrawing}
                onTouchStart={startDrawing} onTouchMove={draw} onTouchEnd={stopDrawing}
              />
              <div className="flex gap-2 mt-2">
                <button onClick={clearSignature} className="text-xs text-gray-500 px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 active:scale-[0.97]">
                  Limpiar
                </button>
                <button onClick={saveSignature} className="text-xs text-gray-800 px-3 py-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 active:scale-[0.97]">
                  Guardar firma
                </button>
              </div>
            </div>

            <div>
              <p className="text-xs text-gray-500 font-medium mb-2">Foto de evidencia</p>
              <input type="file" accept="image/*" capture="environment" ref={fileRef} onChange={handlePhoto} className="hidden" />
              <button onClick={() => fileRef.current?.click()}
                className="flex items-center gap-2 text-sm text-gray-600 px-4 py-2.5 rounded-xl border-2 border-dashed border-gray-300 w-full hover:border-gray-400 transition-colors active:scale-[0.97]"
              >
                <Camera className="w-4 h-4" />
                {photoData ? "Cambiar foto" : "Tomar o subir foto"}
              </button>
              {photoData && (
                <img src={photoData} alt="evidence" className="mt-2 h-32 rounded-xl border border-gray-200 object-cover w-full" />
              )}
            </div>

            <div className="flex gap-3">
              <button onClick={() => setShowPod(false)}
                className="flex-1 py-2.5 rounded-xl border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 active:scale-[0.97]"
              >
                Cancelar
              </button>
              <button onClick={submitPOD} disabled={podSubmitting}
                className="flex-1 py-2.5 bg-[#a37f2d] text-white rounded-xl text-sm font-semibold hover:bg-[#b88f3d] transition-all active:scale-[0.97] disabled:opacity-50"
              >
                {podSubmitting ? "Guardando..." : "Confirmar entrega"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
