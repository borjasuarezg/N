"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  ClipboardList,
  History,
  LoaderCircle,
  RefreshCw,
  type LucideIcon,
} from "lucide-react";
import { CallDetailModal } from "@/components/CallDetailModal";
import { Header } from "@/components/Header";
import { HistoryTab } from "@/components/HistoryTab";
import { LiveOrdersTab } from "@/components/LiveOrdersTab";
import { MenuStockTab } from "@/components/MenuStockTab";
import { ToastStack, type Toast, type ToastTipo } from "@/components/ToastStack";
import { reproducirAlerta } from "@/lib/audio";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  ESTADOS_ACTIVOS,
  ETIQUETAS_ESTADO,
  type MenuItem,
  type Order,
  type OrderStatus,
} from "@/lib/types";

type Pestaña = "en_vivo" | "carta" | "historial";

type RespuestaEstado = {
  error?: string;
  pedido?: Order;
  whatsapp?: { enviado: boolean; error?: string };
};

const pestañas: { id: Pestaña; etiqueta: string; icono: LucideIcon }[] = [
  { id: "en_vivo", etiqueta: "Pedidos en Vivo", icono: ClipboardList },
  { id: "carta", etiqueta: "Carta y Stock en Vivo", icono: BookOpen },
  { id: "historial", etiqueta: "Historial y Llamadas", icono: History },
];

export default function Dashboard() {
  const [pestaña, setPestaña] = useState<Pestaña>("en_vivo");
  const [pedidos, setPedidos] = useState<Order[]>([]);
  const [productos, setProductos] = useState<MenuItem[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [pedidosNuevos, setPedidosNuevos] = useState<Set<string>>(new Set());
  const [pedidosOcupados, setPedidosOcupados] = useState<Set<string>>(new Set());
  const [productosOcupados, setProductosOcupados] = useState<Set<string>>(new Set());
  const [llamadaAbierta, setLlamadaAbierta] = useState<Order | null>(null);

  const contadorToast = useRef(0);
  const idsConocidos = useRef<Set<string>>(new Set());

  const añadirToast = useCallback((mensaje: string, tipo: ToastTipo) => {
    const id = ++contadorToast.current;
    setToasts((actuales) => [...actuales, { id, mensaje, tipo }]);
    window.setTimeout(
      () => setToasts((actuales) => actuales.filter((toast) => toast.id !== id)),
      5000,
    );
  }, []);

  const descartarToast = useCallback((id: number) => {
    setToasts((actuales) => actuales.filter((toast) => toast.id !== id));
  }, []);

  const cargarDatos = useCallback(async () => {
    try {
      const supabase = getSupabaseBrowserClient();
      const [respuestaPedidos, respuestaCarta] = await Promise.all([
        supabase
          .from("orders")
          .select("*")
          .order("created_at", { ascending: false })
          .limit(200),
        supabase
          .from("menu_items")
          .select("*")
          .order("category", { ascending: true })
          .order("name", { ascending: true }),
      ]);

      if (respuestaPedidos.error) throw new Error(respuestaPedidos.error.message);
      if (respuestaCarta.error) throw new Error(respuestaCarta.error.message);

      const pedidosCargados = respuestaPedidos.data ?? [];
      setErrorCarga("");
      setPedidos(pedidosCargados);
      setProductos(respuestaCarta.data ?? []);
      idsConocidos.current = new Set(pedidosCargados.map((pedido) => pedido.id));
    } catch (error) {
      setErrorCarga(
        error instanceof Error
          ? error.message
          : "No se han podido cargar los datos del panel.",
      );
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(cargarDatos);
  }, [cargarDatos]);

  useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    const canal = supabase
      .channel("tpv-multicliente")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "orders" },
        (payload) => {
          const pedido = payload.new as Order;
          if (idsConocidos.current.has(pedido.id)) return;
          idsConocidos.current.add(pedido.id);
          setPedidos((actuales) => [pedido, ...actuales.filter((p) => p.id !== pedido.id)]);
          setPedidosNuevos((actuales) => new Set(actuales).add(pedido.id));
          window.setTimeout(() => {
            setPedidosNuevos((actuales) => {
              const siguientes = new Set(actuales);
              siguientes.delete(pedido.id);
              return siguientes;
            });
          }, 120000);
          reproducirAlerta();
          añadirToast(
            `¡Nuevo pedido #${pedido.order_number} de ${pedido.customer_name}!`,
            "exito",
          );
        },
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "orders" },
        (payload) => {
          const pedido = payload.new as Order;
          idsConocidos.current.add(pedido.id);
          setPedidos((actuales) =>
            actuales.map((p) => (p.id === pedido.id ? pedido : p)),
          );
        },
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "menu_items" },
        (payload) => {
          const producto = payload.new as MenuItem;
          setProductos((actuales) =>
            actuales.map((p) => (p.id === producto.id ? producto : p)),
          );
        },
      )
      .subscribe((estado) => {
        if (estado === "CHANNEL_ERROR") {
          añadirToast(
            "La conexión en tiempo real se ha interrumpido. Recarga la página.",
            "error",
          );
        }
      });

    return () => {
      void supabase.removeChannel(canal);
    };
  }, [añadirToast]);

  const pedidosEnVivo = useMemo(
    () =>
      pedidos
        .filter((pedido) => ESTADOS_ACTIVOS.includes(pedido.status))
        .sort((a, b) => b.created_at.localeCompare(a.created_at)),
    [pedidos],
  );

  const historial = useMemo(
    () =>
      pedidos
        .filter((pedido) => pedido.status === "entregado")
        .sort((a, b) => b.created_at.localeCompare(a.created_at)),
    [pedidos],
  );

  const cambiarEstado = useCallback(
    async (id: string, estado: OrderStatus) => {
      if (pedidosOcupados.has(id)) return;
      setPedidosOcupados((actuales) => new Set(actuales).add(id));
      try {
        const respuesta = await fetch(`/api/orders/${id}/status`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: estado }),
        });
        const datos = (await respuesta.json()) as RespuestaEstado;
        if (!respuesta.ok || !datos.pedido) {
          throw new Error(datos.error ?? "No se pudo actualizar el estado del pedido.");
        }
        setPedidos((actuales) =>
          actuales.map((pedido) =>
            pedido.id === id ? datos.pedido! : pedido,
          ),
        );
        añadirToast(
          `Pedido #${datos.pedido.order_number} → ${ETIQUETAS_ESTADO[estado]}`,
          "exito",
        );
        if (datos.whatsapp?.enviado) {
          añadirToast("Aviso de WhatsApp enviado al cliente.", "info");
        } else if (datos.whatsapp?.error) {
          añadirToast(`WhatsApp no enviado: ${datos.whatsapp.error}`, "error");
        }
      } catch (error) {
        añadirToast(
          error instanceof Error ? error.message : "Error al actualizar el pedido.",
          "error",
        );
      } finally {
        setPedidosOcupados((actuales) => {
          const siguientes = new Set(actuales);
          siguientes.delete(id);
          return siguientes;
        });
      }
    },
    [añadirToast, pedidosOcupados],
  );

  const cambiarStock = useCallback(
    async (producto: MenuItem) => {
      if (productosOcupados.has(producto.id)) return;
      setProductosOcupados((actuales) => new Set(actuales).add(producto.id));
      const disponible = !producto.is_available;
      try {
        const supabase = getSupabaseBrowserClient();
        const { data, error } = await supabase
          .from("menu_items")
          .update({ is_available: disponible })
          .eq("id", producto.id)
          .select()
          .single();
        if (error) throw new Error(error.message);
        if (data) {
          setProductos((actuales) =>
            actuales.map((p) => (p.id === data.id ? data : p)),
          );
        }
        añadirToast(
          `${producto.name}: ${disponible ? "disponible" : "agotado"}.`,
          "exito",
        );
      } catch (error) {
        añadirToast(
          error instanceof Error ? error.message : "No se pudo actualizar el stock.",
          "error",
        );
      } finally {
        setProductosOcupados((actuales) => {
          const siguientes = new Set(actuales);
          siguientes.delete(producto.id);
          return siguientes;
        });
      }
    },
    [añadirToast, productosOcupados],
  );

  const probarSonido = useCallback(() => {
    reproducirAlerta();
    añadirToast("Sonido de notificación reproducido.", "info");
  }, [añadirToast]);

  const brandName = process.env.NEXT_PUBLIC_BRAND_NAME ?? "VozPedidos";
  const businessName = process.env.NEXT_PUBLIC_BUSINESS_NAME ?? "Tu negocio";

  return (
    <div className="flex min-h-full flex-col bg-slate-950">
      <Header
        brandName={brandName}
        businessName={businessName}
        onTestSound={probarSonido}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        <nav
          aria-label="Secciones del panel"
          className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3"
        >
          {pestañas.map(({ id, etiqueta, icono: Icono }) => {
            const activa = pestaña === id;
            const contador =
              id === "en_vivo"
                ? pedidosEnVivo.length
                : id === "carta"
                  ? productos.filter((p) => !p.is_available).length
                  : historial.length;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setPestaña(id)}
                aria-current={activa ? "page" : undefined}
                className={`flex min-h-16 items-center gap-3 rounded-2xl border px-5 text-left transition active:scale-[0.99] ${
                  activa
                    ? "border-emerald-500 bg-emerald-500/15 text-emerald-100"
                    : "border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-600"
                }`}
              >
                <Icono className="h-7 w-7 shrink-0" aria-hidden />
                <span className="min-w-0 flex-1 truncate text-base font-black">{etiqueta}</span>
                <span
                  className={`flex h-9 min-w-9 items-center justify-center rounded-full px-2 text-sm font-black ${
                    activa ? "bg-emerald-500 text-slate-950" : "bg-slate-800 text-slate-300"
                  }`}
                >
                  {contador}
                </span>
              </button>
            );
          })}
        </nav>

        {errorCarga && (
          <div className="mb-6 flex flex-wrap items-center gap-4 rounded-2xl border border-red-500/40 bg-red-950/40 p-5 text-red-100">
            <p className="flex-1 font-semibold">Error al cargar: {errorCarga}</p>
            <button
              type="button"
              onClick={() => {
                setCargando(true);
                setErrorCarga("");
                void cargarDatos();
              }}
              className="flex min-h-12 items-center gap-2 rounded-xl bg-red-600 px-5 font-black text-white transition hover:bg-red-500"
            >
              <RefreshCw className="h-5 w-5" aria-hidden /> Reintentar
            </button>
          </div>
        )}

        {cargando ? (
          <div className="grid gap-5 sm:grid-cols-2">
            {[0, 1, 2, 3].map((clave) => (
              <div
                key={clave}
                className="h-64 animate-pulse rounded-3xl border border-slate-800 bg-slate-900/70"
              />
            ))}
            <p className="col-span-full flex items-center justify-center gap-2 py-4 text-sm font-semibold text-slate-400">
              <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden />
              Cargando datos en tiempo real…
            </p>
          </div>
        ) : (
          <>
            {pestaña === "en_vivo" && (
              <LiveOrdersTab
                orders={pedidosEnVivo}
                onStatusChange={cambiarEstado}
                ocupados={pedidosOcupados}
                pedidosNuevos={pedidosNuevos}
              />
            )}
            {pestaña === "carta" && (
              <MenuStockTab
                items={productos}
                onToggle={cambiarStock}
                ocupados={productosOcupados}
              />
            )}
            {pestaña === "historial" && (
              <HistoryTab orders={historial} onVerLlamada={setLlamadaAbierta} />
            )}
          </>
        )}
      </main>

      <footer className="border-t border-slate-800 px-4 py-5 text-center text-sm text-slate-500">
        {businessName} · Panel táctil con agente de voz IA · Datos sincronizados en tiempo real
      </footer>

      {llamadaAbierta && (
        <CallDetailModal order={llamadaAbierta} onClose={() => setLlamadaAbierta(null)} />
      )}
      <ToastStack toasts={toasts} onDismiss={descartarToast} />
    </div>
  );
}
