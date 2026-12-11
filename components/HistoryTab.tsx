"use client";

import { CalendarDays, Headphones, History, User } from "lucide-react";
import { formatearFechaHora, formatearPrecio } from "@/lib/format";
import { ETIQUETAS_ESTADO, type Order } from "@/lib/types";

export function HistoryTab({
  orders,
  onVerLlamada,
}: {
  orders: Order[];
  onVerLlamada: (order: Order) => void;
}) {
  if (orders.length === 0) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 rounded-3xl border border-dashed border-slate-700 bg-slate-900/40 p-10 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-800 text-slate-400">
          <History className="h-10 w-10" aria-hidden />
        </div>
        <h2 className="text-2xl font-black text-white">Todavía no hay historial</h2>
        <p className="max-w-md text-base text-slate-400">
          Los pedidos entregados aparecerán aquí con su transcripción y grabación de la llamada.
        </p>
      </div>
    );
  }

  return (
    <section className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-900">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-collapse text-left">
          <thead className="bg-slate-950/60 text-xs font-black uppercase tracking-wider text-slate-400">
            <tr>
              <th className="px-5 py-4">Pedido</th>
              <th className="px-5 py-4">Cliente</th>
              <th className="px-5 py-4">Fecha</th>
              <th className="px-5 py-4">Total</th>
              <th className="px-5 py-4">Estado</th>
              <th className="px-5 py-4 text-right">Llamada</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {orders.map((order) => (
              <tr key={order.id} className="transition hover:bg-slate-800/40">
                <td className="px-5 py-4 text-base font-black text-white">#{order.order_number}</td>
                <td className="px-5 py-4">
                  <span className="flex items-center gap-2 text-sm font-semibold text-slate-200">
                    <User className="h-4 w-4 shrink-0 text-slate-500" aria-hidden />
                    <span className="truncate">{order.customer_name}</span>
                  </span>
                </td>
                <td className="px-5 py-4 text-sm text-slate-300">
                  <span className="flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 shrink-0 text-slate-500" aria-hidden />
                    {formatearFechaHora(order.created_at)}
                  </span>
                </td>
                <td className="px-5 py-4 text-sm font-black text-emerald-200">
                  {formatearPrecio(order.total_price)}
                </td>
                <td className="px-5 py-4">
                  <span className="rounded-full bg-slate-700 px-3 py-1.5 text-xs font-black text-slate-200">
                    {ETIQUETAS_ESTADO[order.status]}
                  </span>
                </td>
                <td className="px-5 py-4 text-right">
                  <button
                    type="button"
                    onClick={() => onVerLlamada(order)}
                    className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 text-sm font-black text-emerald-200 transition active:scale-95 hover:bg-emerald-500/20"
                  >
                    <Headphones className="h-5 w-5" aria-hidden />
                    Ver llamada
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
