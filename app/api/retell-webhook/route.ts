import { NextResponse } from "next/server";
import { formatearPrecio } from "@/lib/format";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import type { DeliveryType, Order } from "@/lib/types";
import { enviarWhatsApp } from "@/lib/whatsapp";

type Registro = Record<string, unknown>;

function esRegistro(valor: unknown): valor is Registro {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

function leerTexto(registro: Registro, claves: string[]): string {
  for (const clave of claves) {
    const valor = registro[clave];
    if (typeof valor === "string" && valor.trim()) return valor.trim();
    if (typeof valor === "number" && Number.isFinite(valor)) return String(valor);
  }
  return "";
}

function leerNumero(registro: Registro, claves: string[]): number {
  for (const clave of claves) {
    const valor = registro[clave];
    if (typeof valor === "number" && Number.isFinite(valor)) return valor;
    if (typeof valor === "string" && valor.trim()) {
      const numero = Number(valor.replace(/\s/g, "").replace(",", ".").replace(/[€$]/g, ""));
      if (Number.isFinite(numero)) return numero;
    }
  }
  return 0;
}

function normalizarEntrega(valor: string): DeliveryType {
  const normalizado = valor
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  return /domicilio|delivery|envio|reparto/.test(normalizado) ? "domicilio" : "recoger";
}

function obtenDatosAnalisis(call: Registro): Registro {
  const analisis = call.call_analysis;
  if (!esRegistro(analisis)) return {};

  const datos = analisis.custom_analysis_data;
  if (esRegistro(datos)) return datos;
  if (typeof datos === "string" && datos.trim()) {
    try {
      const parseado: unknown = JSON.parse(datos);
      if (esRegistro(parseado)) return parseado;
    } catch {
      return {};
    }
  }
  return {};
}

export async function POST(request: Request) {
  try {
    const texto = await request.text();
    if (!texto.trim()) {
      return NextResponse.json(
        { error: "El webhook de Retell no ha enviado ningún cuerpo." },
        { status: 400 },
      );
    }

    let payload: unknown;
    try {
      payload = JSON.parse(texto) as unknown;
    } catch {
      return NextResponse.json(
        { error: "El cuerpo del webhook debe ser un JSON válido." },
        { status: 400 },
      );
    }

    if (!esRegistro(payload) || typeof payload.event !== "string") {
      return NextResponse.json(
        { error: "El webhook debe incluir un campo 'event' válido." },
        { status: 400 },
      );
    }

    if (payload.event !== "call_analyzed") {
      return new NextResponse(null, { status: 200 });
    }

    const call = payload.call;
    if (!esRegistro(call)) {
      return NextResponse.json(
        { error: "El evento call_analyzed no incluye los datos de la llamada." },
        { status: 400 },
      );
    }

    const analisis = obtenDatosAnalisis(call);
    const nombre = leerTexto(analisis, [
      "customer_name",
      "nombre_cliente",
      "customerName",
      "name",
    ]);
    const resumen = leerTexto(analisis, [
      "items_summary",
      "resumen_pedido",
      "items",
      "order_summary",
      "productos",
    ]);
    const total = leerNumero(analisis, [
      "total_price",
      "precio_total",
      "importe_total",
      "total",
    ]);
    const tipoEntrega = normalizarEntrega(
      leerTexto(analisis, ["delivery_type", "tipo_entrega", "deliveryType"]),
    );
    const direccion = leerTexto(analisis, [
      "delivery_address",
      "direccion_entrega",
      "direccion",
      "address",
    ]);

    const telefono =
      leerTexto(call, ["from_number", "fromNumber", "from"]) ||
      process.env.TEST_FALLBACK_PHONE ||
      "";
    const transcript =
      leerTexto(call, ["transcript"]) ||
      leerTexto(esRegistro(call.call_analysis) ? call.call_analysis : {}, [
        "transcript",
      ]);
    const grabacion =
      leerTexto(call, ["recording_url", "recordingUrl"]) ||
      leerTexto(esRegistro(call.call_analysis) ? call.call_analysis : {}, [
        "recording_url",
      ]);

    const { data: pedido, error } = await getSupabaseAdmin()
      .from("orders")
      .insert({
        customer_name: nombre || "Cliente",
        customer_phone: telefono,
        items_summary: resumen,
        total_price: total,
        delivery_type: tipoEntrega,
        delivery_address: direccion,
        status: "pendiente",
        transcript,
        recording_url: grabacion,
      })
      .select()
      .single();

    if (error) {
      throw new Error(error.message);
    }

    const negocio = process.env.NEXT_PUBLIC_BUSINESS_NAME ?? "nuestro local";
    const mensaje = [
      `¡Hola${nombre ? `, ${nombre}` : ""}! Hemos recibido tu pedido #${pedido.order_number} en ${negocio}.`,
      total > 0 ? `El importe es de ${formatearPrecio(total)}.` : "",
      "Te avisaremos en cuanto esté listo. ¡Gracias por tu llamada!",
    ]
      .filter(Boolean)
      .join(" ");

    const resultadoWhatsapp = telefono
      ? await enviarWhatsApp(telefono, mensaje)
      : {
          enviado: false,
          error: "No hay teléfono del cliente ni número de respaldo configurado.",
        };

    return NextResponse.json(
      {
        ok: true,
        pedido: pedido as Order,
        whatsapp: resultadoWhatsapp,
      },
      { status: 200 },
    );
  } catch (error) {
    const mensaje =
      error instanceof Error ? error.message : "Error inesperado al procesar el webhook.";
    return NextResponse.json(
      { error: `No se pudo registrar el pedido: ${mensaje}` },
      { status: 500 },
    );
  }
}
