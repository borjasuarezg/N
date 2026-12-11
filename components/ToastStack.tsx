"use client";

import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

export type ToastTipo = "exito" | "error" | "info";

export type Toast = {
  id: number;
  mensaje: string;
  tipo: ToastTipo;
};

const estilos: Record<ToastTipo, { icono: typeof CheckCircle2; clase: string }> = {
  exito: { icono: CheckCircle2, clase: "border-emerald-500/50 bg-emerald-950/95 text-emerald-100" },
  error: { icono: AlertCircle, clase: "border-red-500/50 bg-red-950/95 text-red-100" },
  info: { icono: Info, clase: "border-sky-500/50 bg-sky-950/95 text-sky-100" },
};

export function ToastStack({
  toasts,
  onDismiss,
}: {
  toasts: Toast[];
  onDismiss: (id: number) => void;
}) {
  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[70] flex w-[min(92vw,26rem)] flex-col gap-2">
      {toasts.map((toast) => {
        const { icono: Icono, clase } = estilos[toast.tipo];
        return (
          <div
            key={toast.id}
            role="status"
            className={`pointer-events-auto flex min-h-14 items-center gap-3 rounded-2xl border px-4 py-3 shadow-2xl shadow-black/40 backdrop-blur ${clase}`}
          >
            <Icono className="h-6 w-6 shrink-0" aria-hidden />
            <p className="flex-1 text-sm font-semibold leading-snug">{toast.mensaje}</p>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Cerrar notificación"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition hover:bg-white/10"
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
          </div>
        );
      })}
    </div>
  );
}
