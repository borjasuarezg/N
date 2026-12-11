---
name: supabase-realtime-architect
description: Gestiona esquemas SQL en Supabase, suscripciones Realtime sin fugas de memoria y envío de notificaciones WhatsApp vía Twilio.
---

Cuando implementes lógica de datos o mensajería:
- **Supabase Realtime:** En componentes cliente (`'use client'`), suscríbete a los cambios `INSERT` y `UPDATE` de la tabla `orders` y limpia siempre el canal en el `return` del `useEffect` (`supabase.removeChannel(channel)`).
- **Audio de alerta:** Usa `AudioContext` nativo del navegador para generar un doble tono agradable cuando entre un `INSERT` nuevo en `orders` (evita archivos `.mp3` externos que dan error 404).
- **Twilio WhatsApp:** Formatea siempre los números de teléfono asegurando el prefijo `whatsapp:+34...` si el número español tiene 9 dígitos y no lleva código de país.
