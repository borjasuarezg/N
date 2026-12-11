"use client";

import {
  ChefHat,
  CheckCheck,
  Clock3,
  Euro,
  MapPin,
  Phone,
  Truck,
  User,
  Utensils,
} from "lucide-react";
import { formatearHora, formatearPrecio } from "@/lib/format";
import {
  ESTADOS_ACTIVOS,
  ETIQUETAS_ESTADO,
  type Order,
  type OrderStatus,
} from "@/lib/types";

const estilosEstado: Record<OrderStatus, string> = {
  pendiente: "border border-amber-500/50 bg-amber-500/15 text-amber-200",
  en_cocina: "bg-blue-600 text-white",
  listo: "bg-emerald-600 text-white",
  en_camino: "bg-indigo-600 text-white",
  entregado: "bg-slate-700 text-slate-200",
};

const acciones: {
  estado: OrderStatus;
  etiqueta: string;
  icono: typeof ChefHat;
  clase: string;
}[] = [
  {
    estado: "en_cocina",
    etiqueta: "En Cocina",
    icono: ChefHat,
    clase: "border-blue-500/40 bg-blue-600/20 text-blue-100 hover:bg-blue-600 active:bg-blue-700",
  },
  {
    estado: "listo",
    etiqueta: "Listo para Recoger",
    icono: CheckCheck,
    clase: "border-emerald-500/40 bg-emerald-600/20 text-emerald-100 hover:bg-emerald-600 active:bg-emerald-700",
  },
  {
    estado: "en_camino",
    etiqueta: "En Camino",
    icono: Truck,
    clase: "border-indigo-500/40 bg-indigo-600/20 text-indigo-100 hover:bg-indigo-600 active:bg-indigo-700",
  },
];

export function OrderCard({
  order,
  onStatusChange,
  ocupado,
  esNuevo,
}: {
  order: Order;
  onStatusChange: (id: string, estado: OrderStatus) => void;
  ocupado: boolean;
  esNuevo: boolean;
}) {
  const indiceActual = ESTADOS_ACTIVOS.indexOf(order.status);

  return (
    <article
      className={`flex flex-col gap-4 rounded-3xl border bg-slate-900 p-5 shadow-lg shadow-black/20 ${
        order.status === "pendiente"
          ? "border-amber-500/50"
          : "border-slate-800"
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-800 text-xl font-black text-white">
            #{order.order_number}
          </div>
          <div>
            <p className="text-lg font-black leading-tight text-white">
              Pedido #{order.order_number}
            </p>
            <p className="flex items-center gap-1.5 text-sm text-slate-400">
              <Clock3 className="h-4 w-4" aria-hidden />
              {formatearHora(order.created_at)}
              {esNuevo && order.status === "pendiente" && (
                <span className="ml-1 animate-pulse rounded-full bg-amber-500/20 px-2 py-0.5 text-xs font-black text-amber-300">
                  NUEVO
                </span>
              )}
            </p>
          </div>
        </div>
        <span
          className={`rounded-full px-4 py-2 text-sm font-black ${estilosEstado[order.status]}`}
        >
          {ETIQUETAS_ESTADO[order.status]}
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl bg-slate-950/60 p-4">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            <User className="h-4 w-4" aria-hidden /> Cliente
          </p>
          <p className="mt-1 truncate text-base font-bold text-slate-100">
            {order.customer_name}
          </p>
          <a
            href={`tel:${order.customer_phone.replace(/\s/g, "")}`}
            className="mt-1 inline-flex min-h-8 items-center gap-2 text-sm font-semibold text-sky-300 underline decoration-sky-500/40 underline-offset-2"
          >
            <Phone className="h-4 w-4" aria-hidden />
            {order.customer_phone || "Sin teléfono"}
          </a>
        </div>

        <div className="rounded-2xl bg-slate-950/60 p-4">
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
            <MapPin className="h-4 w-4" aria-hidden />
            {order.delivery_type === "recoger" ? "Recoger en local" : "Entrega a domicilio"}
          </p>
          <p className="mt-1 line-clamp-2 text-sm font-semibold text-slate-200">
            {order.delivery_type === "domicilio"
              ? order.delivery_address || "Dirección pendiente de confirmar"
              : "El cliente pasa a recoger el pedido"}
          </p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-950/40 p-4">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-500">
          <Utensils className="h-4 w-4" aria-hidden /> Resumen de platos
        </p>
        <p className="mt-1 whitespace-pre-wrap text-base font-medium leading-snug text-slate-100">
          {order.items_summary || "Sin resumen disponible"}
        </p>
      </div>

      <div className="flex items-center justify-between rounded-2xl bg-emerald-500/10 px-5 py-3 ring-1 ring-emerald-500/20">
        <span className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-emerald-200/80">
          <Euro className="h-5 w-5" aria-hidden /> Total
        </span>
        <span className="text-2xl font-black text-emerald-200">
          {formatearPrecio(order.total_price)}
        </span>
      </div>

      <div className="grid gap-2 sm:grid-cols-3">
        {acciones.map(({ estado, etiqueta, icono: Icono, clase }) => {
          const desactivado = ocupado || indiceActual >= ESTADOS_ACTIVOS.indexOf(estado);
          return (
            <button
              key={estado}
              type="button"
              disabled={desactivado}
              onClick={() => onStatusChange(order.id, estado)}
              className={`flex min-h-14 items-center justify-center gap-2 rounded-2xl border px-3 text-sm font-black transition active:scale-95 disabled:cursor-not-allowed disabled:border-slate-800 disabled:bg-slate-800/50 disabled:text-slate-600 ${clase}`}
            >
              <Icono className="h-5 w-5 shrink-0" aria-hidden />
              {etiqueta}
            </button>
          );
        })}
      </div>
    </article>
  );
}
