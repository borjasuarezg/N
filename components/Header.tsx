"use client";

import { Radio, Store, Volume2 } from "lucide-react";

export function Header({
  brandName,
  businessName,
  onTestSound,
}: {
  brandName: string;
  businessName: string;
  onTestSound: () => void;
}) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-4 px-4 py-4 sm:px-6">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30">
            <Store className="h-6 w-6" aria-hidden />
          </div>
          <div className="min-w-0">
            <p className="truncate text-xl font-black leading-tight tracking-tight text-white">
              {brandName}
            </p>
            <p className="truncate text-sm font-medium text-slate-400">{businessName}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex min-h-12 items-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4">
            <span className="relative flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-3 w-3 rounded-full bg-emerald-400" />
            </span>
            <span className="text-sm font-bold text-emerald-200">Agente de Voz IA Activo</span>
            <Radio className="h-4 w-4 text-emerald-400" aria-hidden />
          </div>

          <button
            type="button"
            onClick={onTestSound}
            className="flex min-h-12 items-center gap-2 rounded-2xl border border-slate-700 bg-slate-800 px-5 text-sm font-bold text-slate-100 transition active:scale-95 hover:border-slate-500 hover:bg-slate-700"
          >
            <Volume2 className="h-5 w-5" aria-hidden />
            Probar sonido
          </button>
        </div>
      </div>
    </header>
  );
}
