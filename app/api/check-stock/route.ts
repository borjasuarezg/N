import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import type { CartaDisponible, CheckStockResponse } from "@/lib/types";

export async function POST(request: Request) {
  try {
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

    if (typeof cuerpo !== "object" || cuerpo === null || Array.isArray(cuerpo)) {
      return NextResponse.json(
        { error: "El cuerpo de la petición debe ser un objeto JSON." },
        { status: 400 },
      );
    }

    const { data, error } = await getSupabaseAdmin()
      .from("menu_items")
      .select("name, category, price, is_available")
      .order("category", { ascending: true })
      .order("name", { ascending: true });

    if (error) {
      throw new Error(error.message);
    }

    const productos = data ?? [];
    const productosAgotados = productos
      .filter((producto) => !producto.is_available)
      .map((producto) => producto.name);
    const cartaDisponible: CartaDisponible[] = productos
      .filter((producto) => producto.is_available)
      .map((producto) => ({
        nombre: producto.name,
        categoria: producto.category,
        precio: producto.price,
      }));

    const porCategoria = new Map<string, string[]>();
    for (const plato of cartaDisponible) {
      const lista = porCategoria.get(plato.categoria) ?? [];
      lista.push(
        `${plato.nombre} (${plato.precio.toFixed(2).replace(".", ",")} euros)`,
      );
      porCategoria.set(plato.categoria, lista);
    }

    const partes: string[] = [
      productosAgotados.length > 0
        ? `Productos agotados hoy: ${productosAgotados.join(", ")}.`
        : "Hoy no hay ningún producto agotado.",
    ];

    if (porCategoria.size > 0) {
      const categorias = Array.from(porCategoria.entries())
        .map(([categoria, platos]) => `${categoria}: ${platos.join(", ")}`)
        .join(". ");
      partes.push(`Carta disponible: ${categorias}.`);
    } else {
      partes.push("No hay platos disponibles en este momento.");
    }

    const respuesta: CheckStockResponse = {
      mensaje: partes.join(" "),
      productos_agotados: productosAgotados,
      carta_disponible: cartaDisponible,
      actualizado_en: new Date().toISOString(),
    };

    return NextResponse.json(respuesta, { status: 200 });
  } catch (error) {
    const mensaje =
      error instanceof Error ? error.message : "Error inesperado al consultar el stock.";
    return NextResponse.json(
      { error: `No se pudo consultar el stock: ${mensaje}` },
      { status: 500 },
    );
  }
}
