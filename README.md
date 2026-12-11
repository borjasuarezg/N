# TPV de pedidos con agente de voz IA

Panel web táctil (tablet-first) de marca blanca para gestionar en tiempo real los pedidos telefónicos tomados por un agente de voz de Retell AI, con actualización instantánea vía Supabase Realtime y avisos por WhatsApp de Twilio.

## Stack

- Next.js 16 (App Router) + TypeScript estricto
- Tailwind CSS 4 + Lucide Icons
- Supabase (Postgres, RLS y Realtime)
- Retell AI (Custom Functions y webhooks)
- Twilio REST API (WhatsApp)

## Puesta en marcha

1. Instala dependencias: `npm install`.
2. Copia la plantilla de variables: `cp .env.example .env.local` y rellena los valores.
3. Ejecuta `supabase/schema.sql` en el **SQL Editor** de tu proyecto de Supabase.
4. Arranca el entorno de desarrollo: `npm run dev` y abre `http://localhost:3000`.
5. Verifica la compilación: `npm run build`.

## Integración con Retell AI

- **Custom Function `check_stock`:** `POST https://TU_DOMINIO/api/check-stock`. Devuelve `mensaje` (texto listo para que el modelo lo lea en voz alta), `productos_agotados` y `carta_disponible` con precios.
- **Webhook de llamadas:** `POST https://TU_DOMINIO/api/retell-webhook`, suscrito al evento `call_analyzed`. Lee los datos del pedido desde `call.call_analysis.custom_analysis_data` y el teléfono desde `call.from_number`. Si no hay teléfono, usa `TEST_FALLBACK_PHONE`. Los eventos `call_started` y `call_ended` se ignoran para no duplicar pedidos.
- **Cambio de estado:** el panel llama a `POST /api/orders/:id/status`. Cuando el estado pasa a `listo` o `en_camino`, se envía automáticamente el aviso de WhatsApp al cliente.

## Estructura

- `supabase/schema.sql`: tablas `menu_items` y `orders`, datos de ejemplo, RLS y publicación Realtime de `orders`.
- `components/`: interfaz táctil (cabecera, pestañas, tarjetas, interruptor de stock, historial y modal de llamada).
- `app/api/`: endpoints de stock, webhook de Retell y cambio de estado.
- `lib/`: clientes de Supabase, tipos, formato, audio de alerta y envío de WhatsApp.

## Marca blanca

Los textos de la cabecera se controlan con `NEXT_PUBLIC_BRAND_NAME` y `NEXT_PUBLIC_BUSINESS_NAME`. Toda la interfaz y los mensajes de WhatsApp están en español de España.
# N
