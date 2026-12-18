# Project memory

## Product intent & audience

- ReUsApp: marketplace B2B peruano de reventa de excedentes/mermas por rubro (cuero/calzado, agro, etc.), conectando vendedores (talleres, fundos, agroexportadoras) y compradores.
- Audiencia: negocios locales en Perú; precios en soles (S/). Ejemplos por rubro con fotos en el inicio.
- Categoría "Agro y cosecha" con etiqueta "disponible hasta" es parte del catálogo base a preservar entre versiones.
- Decisión del usuario: eliminar toda referencia de versión ("V3"/"Versión 3") del producto — no usar etiquetas de versión en UI ni branding.

## Brand personality & voice

- Tono práctico y confiable, enfocado en transparencia de costos y certeza de cobro/pago.
- Español (Perú); términos locales: jabas, sacos, fundo, taller, descarte, retazos.

## Visual design & UX direction

- Estética heredada — mantenerla al iterar (Tailwind + lucide-react icons, JSX, hooks); no alterar diseño/colores en cambios puntuales.
- Fichas de producto sin acordeones: calidad, unidad, lote mínimo, disponibilidad, ubicación y flecha de flete siempre visibles (anti-fricción, sin contenido plegado).
- Evitar bloques vacíos: ocultar reseñas si no existen.
- Selector de cantidad para compras parciales (desde lote mínimo hasta lote total).
- Botón flotante verde persistente de WhatsApp ("Ayuda y Publicación Asistida"); botones contextuales en ficha y pedidos con código de pedido prellenado; el número visible se muestra formateado "+51 946 442 728".
- Pestañas interactivas "Vista Vendedor (Demo en vivo)" / "Vista Comprador (Demo en vivo)" en encabezado e inicio, con casos: retazos de cuero por kg (taller) y descarte de sandía por jabas (fundo).

## Decisions, constraints & rationale

- Stack: Vite + React, Tailwind, lucide-react; alias `@/` para imports (ver `.bolt/prompt`).
- **Comisión fija de 6%** en toda la aplicación (checkout, panel del vendedor, textos informativos, base de datos de pedidos); reemplaza la comisión escalonada por volumen (8/6/4/3%) — sin rangos ni selectores.
- Compras parciales permitidas (lote mínimo → lote total); eliminada la compra obligatoria de lote completo.
- Verificación: insignias "Vendedor/Comprador Verificado" (validación RUC/DNI, taller/empresa); publicación con checklist de calidad, fotos reales obligatorias, unidades por rubro (kg, sacos, planchas, metros, jabas) y opción de publicación recurrente.
- Desglose obligatorio en ficha/pago/pedido: Subtotal + Flete compartido estimado = Total final.
- Tarjeta "Certeza de cobro y comprobante": pago en custodia, fecha de depósito programada/realizada, comprobante descargable (boleta/factura/constancia).
- Cálculo previo "Recibirás S/ X" antes de confirmar (visible para ambos roles).
- Rastreador tipo Olva Courier en "Mi pedido": 5 hitos con código de seguimiento y fecha/hora — Pago asegurado → Verificación y recojo → En tránsito → Entregado y conformidad → Fondos liberados.
- WhatsApp es el canal principal de asistencia, publicación asistida y notificaciones (enlaces con mensaje prellenado).
- Número de WhatsApp oficial definido por el usuario: mostrar como "+51 946 442 728" en texto visible; enlaces usan `https://wa.me/51946442728` (sin "+" ni espacios, conservando mensaje prellenado). El número anterior (placeholder demo) fue eliminado en todo el proyecto.

## Open questions & assumptions

- Hitos del rastreador y comprobantes siguen simulados en demo; sin backend real de pagos/logística confirmado.
- El 6% fijo fue ordenado por el usuario; validar con negocio si requerirá ajuste futuro.
- Supuesto: los umbrales/rangos de la antigua comisión escalonada ya no deben reaparecer en UI ni lógica.