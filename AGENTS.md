# Reglas del Proyecto SaaS de Agentes de Voz

## Stack Tecnológico
- Framework: Next.js (App Router) con TypeScript estricto (`strict: true`).
- Estilos: Tailwind CSS + Lucide Icons.
- Base de datos y Realtime: Supabase (`@supabase/supabase-js`).
- Telefonía y WhatsApp: Retell AI (Webhooks + Custom Functions) y Twilio REST API.

## Estándares de Calidad Obligatorios
1. **Código listo para producción:** Nunca dejes `TODO`, datos falsos hardcodeados en la lógica ni funciones a medias.
2. **Validación y Seguridad:** Todos los endpoints en `app/api/` deben validar el cuerpo de la petición, manejar errores con bloques `try/catch` y devolver códigos HTTP claros (`200`, `400`, `500`) con mensajes en español.
3. **Diseño Táctil (Tablet-First):** La interfaz está pensada para usarse con el dedo en el mostrador de un restaurante o clínica. Botones grandes (mínimo `min-h-[48px]`), alto contraste, cero menús ocultos complejos y feedback visual inmediato al pulsar.
4. **Idioma:** Toda la interfaz de usuario, notificaciones de WhatsApp y mensajes hacia el agente de voz deben estar en español de España natural.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
