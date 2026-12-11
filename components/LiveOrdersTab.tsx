"use client";

import { BellRing, Inbox } from "lucide-react";
import { OrderCard } from "@/components/OrderCard";
import type { Order, OrderStatus } from "@/lib/types";

export function LiveOrdersTab({
  orders,
  onStatusChange,
  ocupados,
  pedidosNuevos,
}: {
  orders: Order[];
  onStatusChange: (id: string, estado: OrderStatus) => void;
  ocupados: Set<string>;
  pedidosNuevos: Set<string>;
}) {
  if (orders.length === 0) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 rounded-3xl border border-dashed border-slate-700 bg-slate-900/40 p-10 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-800 text-slate-400">
          <Inbox className="h-10 w-10" aria-hidden />
        </div>
        <h2 className="text-2xl font-black text-white">Sin pedidos activos</h2>
        <p className="max-w-md text-base text-slate-400">
          Los pedidos que tome el agente de voz aparecerán aquí automáticamente con una alerta sonora.
        </p>
        <p className="flex items-center gap-2 text-sm font-semibold text-emerald-300">
          <BellRing className="h-5 w-5" aria-hidden /> Escuchando nuevos pedidos en tiempo real
        </p>
      </div>
    );
  }

  return (
    <section className="grid gap-5 lg:grid-cols-2">
      {orders.map((order) => (
        <OrderCard
          key={order.id}
          order={order}
          onStatusChange={onStatusChange}
          ocupado={ocupados.has(order.id)}
          esNuevo={pedidosNuevos.has(order.id)}
        />
      ))}
    </section>
  );
}
