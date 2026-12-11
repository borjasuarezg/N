import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { ESTADOS_PEDIDO, type Order, type OrderStatus } from "@/lib/types";
import { enviarWhatsApp } from "@/lib/whatsapp";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function mensajeEstado(
  estado: OrderStatus,
  numeroPedido: number,
  entrega: string,
): string {
  const negocio = process.env.NEXT_PUBLIC_BUSINESS_NAME ?? "nuestro local";

  if (estado === "listo") {
    return entrega === "recoger"
      ? `¡Buenas noticias! Tu pedido #${numeroPedido} ya está listo para recoger en ${negocio}. ¡Te esperamos!`
      : `¡Tu pedido #${numeroPedido} ya está listo! En breve sale a reparto hacia tu domicilio. ¡Gracias!`;
  }

  return `¡Tu pedido #${numeroPedido} va en camino! Llegará a tu domicilio en breve. ¡Gracias por elegir ${negocio}!`;
}

type ContextoRuta = { params: Promise<{ id: string }> };

export async function POST(request: Request, { params }: ContextoRuta) {
  try {
    const { id } = await params;

    if (!UUID_REGEX.test(id)) {
      return NextResponse.json(
        { error: "El identificador del pedido no es válido." },
        { status: 400 },
      );
    }

    const texto = await request.text();
    let cuerpo: unknown = {};
    if (texto.trim()) {
      try {
        cuerpo = JSON.parse(texto) as unknown;
      } catch {
        return NextResponse.json(
          { error: "El cuerpo de la petición debe ser un JSON válido." },
          { status: 400 },
        );
      }
    }

    if (
      typeof cuerpo !== "object" ||
      cuerpo === null ||
      Array.isArray(cuerpo) ||
      typeof (cuerpo as { status?: unknown }).status !== "string"
    ) {
      return NextResponse.json(
        { error: "Debes indicar un estado válido en el campo 'status'." },
        { status: 400 },
      );
    }

    const estado = (cuerpo as { status: string }).status as OrderStatus;
    if (!ESTADOS_PEDIDO.includes(estado)) {
      return NextResponse.json(
        { error: `El estado '${estado}' no es válido.` },
        { status: 400 },
      );
    }

    const supabase = getSupabaseAdmin();
    const { data: anterior, error: errorBusqueda } = await supabase
      .from("orders")
      .select("id, customer_phone, order_number, total_price, delivery_type")
      .eq("id", id)
      .maybeSingle();

    if (errorBusqueda) {
      throw new Error(errorBusqueda.message);
    }
    if (!anterior) {
      return NextResponse.json(
        { error: "No se ha encontrado el pedido solicitado." },
        { status: 404 },
      );
    }

    const { data: pedido, error: errorActualizacion } = await supabase
      .from("orders")
      .update({ status: estado })
      .eq("id", id)
      .select()
      .single();

    if (errorActualizacion) {
      throw new Error(errorActualizacion.message);
    }

    let whatsapp:
      | { enviado: boolean; sid?: string; error?: string }
      | undefined;

    if ((estado === "listo" || estado === "en_camino") && anterior.customer_phone) {
      whatsapp = await enviarWhatsApp(
        anterior.customer_phone,
        mensajeEstado(estado, anterior.order_number, anterior.delivery_type),
      );
    } else if ((estado === "listo" || estado === "en_camino") && !anterior.customer_phone) {
      whatsapp = {
        enviado: false,
        error: "El pedido no tiene teléfono de cliente; no se ha enviado el aviso.",
      };
    }

    return NextResponse.json(
      {
        ok: true,
        pedido: pedido as Order,
        whatsapp,
      },
      { status: 200 },
    );
  } catch (error) {
    const mensaje =
      error instanceof Error ? error.message : "Error inesperado al actualizar el pedido.";
    return NextResponse.json(
      { error: `No se pudo actualizar el pedido: ${mensaje}` },
      { status: 500 },
    );
  }
}
