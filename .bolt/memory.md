# Project memory

## Product intent & audience

- ReUsApp V3: marketplace B2B peruano de reventa de excedentes/mermas por rubro (cuero/calzado, agro, etc.), conectando vendedores (talleres, fundos, agroexportadoras) y compradores.
- Audiencia: negocios locales en Perú; precios en soles (S/). Ejemplos por rubro con fotos en el inicio.
- Categoría "Agro y cosecha" con etiqueta "disponible hasta" es parte del catálogo base a preservar entre versiones.

## Brand personality & voice

- Tono práctico y confiable, enfocado en transparencia de costos y certeza de cobro/pago.
- Español (Perú); términos locales: jabas, sacos, fundo, taller, descarte, retazos.

## Visual design & UX direction

- Estética heredada de V2 — mantenerla al iterar (Tailwind + lucide-react icons, JSX, hooks).
- Fichas de producto sin acordeones: calidad, unidad, lote mínimo, disponibilidad, ubicación y flecha de flete siempre visibles (anti-fricción, sin contenido plegado).
- Evitar bloques vacíos: ocultar reseñas si no existen.
- Selector de cantidad para compras parciales (desde lote mínimo hasta lote total).
- Botón flotante verde persistente de WhatsApp ("Ayuda y Publicación Asistida"); botones contextuales en ficha y pedidos con código de pedido prellenado.
- Pestañas interactivas "Vista Vendedor (Demo en vivo)" / "Vista Comprador (Demo en vivo)" en encabezado e inicio, con casos: retazos de cuero por kg (taller) y descarte de sandía por jabas (fundo).

## Decisions, constraints & rationale

- Stack: Vite + React, Tailwind, lucide-react; alias `@/` para imports (ver `.bolt/prompt`).
- Comisión escalonada por volumen reemplaza comisión plana: 8% / 6% / 4% / 3% según monto.
- Compras parciales permitidas (lote mínimo → lote total); eliminada la compra obligatoria de lote completo.
- Verificación: insignias "Vendedor/Comprador Verificado" (validación RUC/DNI, taller/empresa); publicación con checklist de calidad, fotos reales obligatorias, unidades por rubro (kg, sacos, planchas, metros, jabas) y opción de publicación recurrente.
- Desglose obligatorio en ficha/pago/pedido: Subtotal + Flete compartido estimado = Total final.
- Tarjeta "Certeza de cobro y comprobante": pago en custodia, fecha de depósito programada/realizada, comprobante descargable (boleta/factura/constancia).
- Cálculo previo "Recibirás S/ X" antes de confirmar (visible para ambos roles).
- Rastreador tipo Olva Courier en "Mi pedido": 5 hitos con código de seguimiento y fecha/hora — Pago asegurado → Verificación y recojo → En tránsito → Entregado y conformidad → Fondos liberados.
- WhatsApp es el canal principal de asistencia, publicación asistida y notificaciones (enlaces con mensaje prellenado).
- Número de WhatsApp de asistencia es placeholder de demo; pendiente el número real del cliente.

## Open questions & assumptions

- Número real de WhatsApp para asistencia/avisos aún no proporcionado.
- Los hitos del rastreador y comprobantes son simulados en demo; sin backend real de pagos/logística confirmado.
- Porcentajes y umbrales exactos de la comisión escalonada son propuesta inicial (8/6/4/3%); validar con negocio.