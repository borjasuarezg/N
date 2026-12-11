const TWILIO_API_URL = "https://api.twilio.com/2010-04-01/Accounts";

export type ResultadoWhatsApp = {
  enviado: boolean;
  sid?: string;
  error?: string;
};

/**
 * Normaliza cualquier número español a formato E.164 con prefijo whatsapp:.
 * Ejemplos: "600123456" -> "whatsapp:+34600123456",
 *           "+34 600 123 456" -> "whatsapp:+34600123456".
 */
export function formatearNumeroWhatsapp(numero: string): string | null {
  const limpio = numero.trim().replace(/^whatsapp:/i, "");
  const soloDigitos = limpio.replace(/[^\d+]/g, "");
  if (!soloDigitos) return null;

  const sinMas = soloDigitos.replace(/\+/g, "");
  if (!/^\d+$/.test(sinMas)) return null;

  const e164 =
    sinMas.length === 9 && /^[6789]/.test(sinMas)
      ? `+34${sinMas}`
      : `+${sinMas}`;

  return `whatsapp:${e164}`;
}

export async function enviarWhatsApp(
  destinatario: string,
  mensaje: string,
): Promise<ResultadoWhatsApp> {
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_WHATSAPP_FROM;

  if (!accountSid || !authToken || !from) {
    return {
      enviado: false,
      error: "Faltan credenciales de Twilio en las variables de entorno.",
    };
  }

  const to = formatearNumeroWhatsapp(destinatario);
  if (!to) {
    return { enviado: false, error: "El número de teléfono del cliente no es válido." };
  }

  const fromFormateado = from.startsWith("whatsapp:") ? from : `whatsapp:${from}`;

  try {
    const respuesta = await fetch(
      `${TWILIO_API_URL}/${encodeURIComponent(accountSid)}/Messages.json`,
      {
        method: "POST",
        headers: {
          Authorization: `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString("base64")}`,
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: new URLSearchParams({
          To: to,
          From: fromFormateado,
          Body: mensaje,
        }),
        cache: "no-store",
      },
    );

    if (!respuesta.ok) {
      const detalle = (await respuesta.text()).slice(0, 300);
      return {
        enviado: false,
        error: `Twilio devolvió el estado ${respuesta.status}: ${detalle}`,
      };
    }

    const datos = (await respuesta.json()) as { sid?: string };
    return { enviado: true, sid: datos.sid };
  } catch (error) {
    return {
      enviado: false,
      error: error instanceof Error ? error.message : "Error desconocido al enviar el WhatsApp.",
    };
  }
}
