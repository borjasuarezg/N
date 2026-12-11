---
name: retell-voice-integration
description: Implementa webhooks, Custom Functions y validación de firma para agentes telefónicos de Retell AI.
---

Cuando trabajes con endpoints conectados a Retell AI:
- **Para Custom Functions (`/api/check-stock`):** Retell AI espera siempre una respuesta rápida (< 2 segundos) en formato JSON limpio. Devuelve siempre un texto estructurado fácil de leer por el modelo de voz (ej. `"Productos agotados hoy: Queso Gorgonzola. Carta disponible: ..."`).
- **Para Webhooks (`/api/retell-webhook`):**
  - Procesa únicamente el evento `call_analyzed` (ignora `call_started` y `call_ended` devolviendo `200 OK` vacío para evitar duplicar pedidos en la base de datos).
  - Extrae los datos del pedido desde `payload.call.call_analysis.custom_analysis_data` y el teléfono del cliente desde `payload.call.from_number`.
  - Si `from_number` viene vacío (llamadas de prueba web), usa un número de respaldo definido en `.env` (`TEST_FALLBACK_PHONE`) para que el flujo de WhatsApp se pueda probar igual.
