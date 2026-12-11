"use client";

import { useEffect } from "react";
import { Headphones, Mic2, Phone, X } from "lucide-react";
import { formatearFechaHora, formatearPrecio } from "@/lib/format";
import { ETIQUETAS_ESTADO, type Order } from "@/lib/types";

export function CallDetailModal({
  order,
  onClose,
}: {
  order: Order;
  onClose: () => void;
}) {
  useEffect(() => {
    const alPulsar = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") onClose();
    };
    window.addEventListener("keydown", alPulsar);
    return () => window.removeEventListener("keydown", alPulsar);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`Detalle de la llamada del pedido ${order.order_number}`}
      onClick={onClose}
    >
      <div
        className="max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-slate-700 bg-slate-900 shadow-2xl"
        onClick={(evento) => evento.stopPropagation()}
      >
        <div className="sticky top-0 flex items-center justify-between gap-4 border-b border-slate-800 bg-slate-900/95 px-6 py-5 backdrop-blur">
          <div className="flex items-center gap-3">
            <Headphones className="h-7 w-7 text-emerald-300" aria-hidden />
            <div>
              <h2 className="text-xl font-black text-white">
                Pedido #{order.order_number} · {ETIQUETAS_ESTADO[order.status]}
              </h2>
              <p className="text-sm text-slate-400">{formatearFechaHora(order.created_at)}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-12 min-w-12 items-center justify-center rounded-2xl border border-slate-700 bg-slate-800 text-slate-200 transition hover:bg-slate-700"
            aria-label="Cerrar detalle"
          >
            <X className="h-6 w-6" aria-hidden />
          </button>
        </div>

        <div className="space-y-5 p-6">
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-slate-950/60 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Cliente</p>
              <p className="mt-1 font-bold text-slate-100">{order.customer_name}</p>
            </div>
            <div className="rounded-2xl bg-slate-950/60 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Teléfono</p>
              <p className="mt-1 flex items-center gap-2 font-bold text-slate-100">
                <Phone className="h-4 w-4 text-sky-300" aria-hidden />
                {order.customer_phone || "Sin teléfono"}
              </p>
            </div>
            <div className="rounded-2xl bg-slate-950/60 p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Total</p>
              <p className="mt-1 text-lg font-black text-emerald-200">
                {formatearPrecio(order.total_price)}
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-slate-950/60 p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Resumen del pedido
            </p>
            <p className="mt-1 whitespace-pre-wrap font-semibold text-slate-100">
              {order.items_summary || "Sin resumen disponible"}
            </p>
            <p className="mt-2 text-sm text-slate-400">
              {order.delivery_type === "domicilio"
                ? `Entrega a domicilio: ${order.delivery_address || "dirección no registrada"}`
                : "Recogida en el local"}
            </p>
          </div>

          <div>
            <h3 className="mb-2 flex items-center gap-2 text-sm font-black uppercase tracking-wider text-slate-300">
              <Mic2 className="h-5 w-5 text-emerald-300" aria-hidden />
              Transcripción completa de la llamada
            </h3>
            <div className="max-h-72 overflow-y-auto rounded-2xl border border-slate-800 bg-slate-950 p-5">
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-200">
                {order.transcript || "No hay transcripción disponible para esta llamada."}
              </p>
            </div>
          </div>

          <div>
            <h3 className="mb-2 text-sm font-black uppercase tracking-wider text-slate-300">
              Grabación de la llamada
            </h3>
            {order.recording_url ? (
              <audio
                controls
                src={order.recording_url}
                className="w-full rounded-2xl border border-slate-800 bg-slate-950 p-2"
              >
                Tu navegador no admite reproductores de audio.
              </audio>
            ) : (
              <p className="rounded-2xl border border-slate-800 bg-slate-950 p-5 text-sm text-slate-400">
                No hay grabación disponible para esta llamada.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
