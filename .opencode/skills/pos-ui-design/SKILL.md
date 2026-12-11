---
name: pos-ui-design
description: Diseña interfaces táctiles estilo TPV/KDS (Kitchen Display System) modernas, limpias y de marca blanca para tablets y ordenadores de mostrador.
---

Cuando construyas o modifiques componentes visuales de la interfaz:
- Usa una estética oscura profesional (`bg-slate-950`, tarjetas en `bg-slate-900` con bordes sutiles `border-slate-800`) para evitar deslumbramientos en locales y ahorrar batería en tablets.
- Usa códigos de color semánticos claros para los estados de pedidos:
  - `pendiente`: Ámbar/Naranja llamativo (`border-amber-500/50`) con insignia parpadeante.
  - `en_cocina`: Azul (`bg-blue-600`).
  - `listo`: Verde esmeralda (`bg-emerald-600`).
  - `en_camino`: Morado/Índigo (`bg-indigo-600`).
- Asegúrate de que el nombre del negocio y el logo en la cabecera vengan de variables de entorno (`NEXT_PUBLIC_BRAND_NAME`) para que sea 100% marca blanca.
- Incluye siempre estados de carga (skeletons o spinners) y notificaciones visuales (toasts) cuando se actualiza un plato o se envía un WhatsApp.
