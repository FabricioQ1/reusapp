/*
# Comisión fija del 6% en toda la aplicación

1. Resumen
- La comisión de ReUsApp deja de ser escalonada (8% / 6% / 4% / 3% según el monto
  del pedido) y pasa a ser un porcentaje fijo del 6% sobre el subtotal.

2. Funciones modificadas
- `tiered_fee_cents(int)`: ahora devuelve exactamente 6% del subtotal en centavos,
  redondeado, sin rangos por volumen. Se mantiene el nombre para no romper las
  llamadas existentes de `create_order_v3`.

3. Compatibilidad
- `create_order_v3` no cambia: sigue usando `tiered_fee_cents`, que ahora aplica 6%.
- Los pedidos ya existentes no se modifican; solo los pedidos nuevos se calculan
  con la comisión fija del 6%.

4. Seguridad
- Sin cambios: se conserva el esquema de RLS, privilegios y permisos de ejecución
  existentes para las funciones.
*/

create or replace function tiered_fee_cents(subtotal_cents int)
returns int
language sql
immutable
as $$
  select round(subtotal_cents * 0.06)::int;
$$;
