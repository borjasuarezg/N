"use client";

import { useMemo } from "react";
import { CircleCheck, CircleX, LoaderCircle, Package } from "lucide-react";
import { formatearPrecio } from "@/lib/format";
import type { MenuItem } from "@/lib/types";

export function MenuStockTab({
  items,
  onToggle,
  ocupados,
}: {
  items: MenuItem[];
  onToggle: (item: MenuItem) => void;
  ocupados: Set<string>;
}) {
  const grupos = useMemo(() => {
    const mapa = new Map<string, MenuItem[]>();
    for (const item of items) {
      const lista = mapa.get(item.category) ?? [];
      lista.push(item);
      mapa.set(item.category, lista);
    }
    return Array.from(mapa.entries());
  }, [items]);

  const disponibles = items.filter((item) => item.is_available).length;

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-4">
        <Package className="h-6 w-6 text-slate-400" aria-hidden />
        <p className="text-base font-bold text-slate-100">
          {items.length} productos · <span className="text-emerald-300">{disponibles} disponibles</span> ·{" "}
          <span className="text-amber-300">{items.length - disponibles} agotados</span>
        </p>
        <p className="w-full text-sm text-slate-400 sm:ml-auto sm:w-auto">
          Toca un producto para cambiar su disponibilidad al instante.
        </p>
      </div>

      {grupos.map(([categoria, productos]) => (
        <div key={categoria}>
          <h2 className="mb-3 flex items-center gap-2 text-lg font-black uppercase tracking-wide text-slate-300">
            <span className="h-6 w-1.5 rounded-full bg-emerald-500" aria-hidden />
            {categoria}
          </h2>
          <div className="grid gap-3 lg:grid-cols-2">
            {productos.map((item) => {
              const ocupado = ocupados.has(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  role="switch"
                  aria-checked={item.is_available}
                  aria-label={`${item.name}: ${item.is_available ? "disponible" : "agotado"}. Tocar para cambiar.`}
                  disabled={ocupado}
                  onClick={() => onToggle(item)}
                  className={`flex min-h-20 w-full items-center justify-between gap-4 rounded-2xl border px-5 py-4 text-left transition active:scale-[0.99] disabled:cursor-wait disabled:opacity-60 ${
                    item.is_available
                      ? "border-slate-800 bg-slate-900 hover:border-slate-600"
                      : "border-amber-500/30 bg-amber-950/20 hover:border-amber-500/60"
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-4">
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                        item.is_available
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-amber-500/15 text-amber-300"
                      }`}
                    >
                      {ocupado ? (
                        <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden />
                      ) : item.is_available ? (
                        <CircleCheck className="h-5 w-5" aria-hidden />
                      ) : (
                        <CircleX className="h-5 w-5" aria-hidden />
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-base font-bold text-slate-100">
                        {item.name}
                      </span>
                      <span className="block text-sm font-semibold text-slate-400">
                        {formatearPrecio(item.price)}
                      </span>
                    </span>
                  </span>

                  <span className="flex shrink-0 items-center gap-3">
                    <span
                      className={`hidden text-sm font-black uppercase sm:block ${
                        item.is_available ? "text-emerald-300" : "text-amber-300"
                      }`}
                    >
                      {item.is_available ? "ON" : "OFF"}
                    </span>
                    <span
                      className={`relative h-10 w-18 rounded-full transition-colors ${
                        item.is_available ? "bg-emerald-500" : "bg-slate-600"
                      }`}
                    >
                      <span
                        className={`absolute top-1 h-8 w-8 rounded-full bg-white shadow transition-all ${
                          item.is_available ? "left-9" : "left-1"
                        }`}
                      />
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </section>
  );
}
