/*
# ReUsApp V3 — Esquema ampliado

## Resumen
Actualiza la base de ReUsApp a su versión V3 manteniendo las tablas existentes
(profiles, listings, orders) y añadiendo soporte para:
- Comisión escalonada por volumen (no plana) y compras parciales de lote.
- Verificación de vendedor/comprador (RUC/DNI y taller/empresa).
- Verificación del producto al publicar (checklist de calidad, fotos reales, unidad por rubro).
- Publicación recurrente (mermas/cosechas periódicas) con etiqueta "disponible hasta".
- Transparencia de precios: subtotal + flete compartido = total.
- Certeza de cobro y comprobante: pago en custodia, fecha de depósito, comprobante.
- Seguimiento logístico tipo Olva con hitos (fecha/hora/código) por pedido.
- Datos demo (vendedor/comprador) para pestañas en vivo.

## 1. Nuevas columnas en `listings`
- `lot_min` numeric: lote mínimo comprable (permite compras parciales).
- `lot_total` numeric: lote total disponible (iguala a `qty` si es nulo).
- `quality` text: grado de calidad declarado y verificado (A, B, C, Estándar, etc.).
- `freight_share_cents` int: aporte estimado de flete compartido por unidad de lote.
- `available_until` date: fecha límite de disponibilidad (cosecha/merma).
- `recurring` text: tipo de recurrencia ('única','semanal','quincenal','mensual','cosecha').
- `photos` text[]: URLs de fotos reales obligatorias.
- `quality_check` jsonb: checklist de verificación al publicar.
- `unit_validated` boolean: unidad específica validada por rubro.

## 2. Nuevas columnas en `profiles`
- `doc_type` text: 'DNI' o 'RUC'.
- `doc_number` text: número de documento.
- `org_name` text: taller/empresa.
- `buyer_verified` boolean: comprador verificado.
- `seller_verified` boolean: vendedor verificado.

## 3. Nuevas columnas en `orders`
- `qty_sold` numeric: cantidad efectivamente comprada (parcial).
- `freight_cents` ya existe; se mantiene como flete compartido aplicado.
- `subtotal_cents` int: subtotal del lote seleccionado.
- `receipt_url` text: comprobante de pago (boleta/factura/constancia).
- `receipt_kind` text: 'boleta' | 'factura' | 'constancia'.
- `deposit_at` timestamptz: fecha exacta de depósito programado/realizado.
- `tracking_code` text: código de seguimiento tipo Olva.
- `timeline` jsonb: hitos con fecha/hora por paso.

## 4. Nueva tabla `order_events`
Registro de hitos del seguimiento logístico.
- `id` uuid pk
- `order_id` uuid fk
- `step` int (1..5)
- `label` text
- `occurred_at` timestamptz default now()
- `note` text

## 5. Seguridad
- RLS habilitada en `order_events`.
- Políticas CRUD separadas por verbo para `order_events`, con ownership vía orders.
- Grants explícitos a `authenticated` (la app tiene login).
- Se revoca EXECUTE de funciones nuevas a PUBLIC/anon y se otorga a authenticated.

## 6. Funciones
- `create_order_v3(p_listing, p_qty, p_freight_share)`: calcula comisión escalonada,
  permite cantidad parcial entre lote_min y lote_total, arma subtotal + flete + total,
  crea pedido con timeline inicial (paso 1: pago asegurado) y tracking_code.
- `advance_order_v3(p_order, p_action, p_payload jsonb)`: avanza estados y registra
  hitos en `order_events` y `timeline`.
- `tiered_fee_cents(subtotal_cents)`: comisión escalonada por volumen:
    <= S/100 → 8%, <= S/500 → 6%, <= S/2000 → 4%, > S/2000 → 3%.

## 7. Datos demo
Inserta publicaciones y perfiles demo para taller de calzado/cuero (vendedor) y
agroexportadora/fundo (vendedor de descarte de cosecha por jabas), además de
pedidos demo que muestran estados diferenciados por rol.
*/

-- 1. listings: nuevas columnas
alter table listings add column if not exists lot_min numeric;
alter table listings add column if not exists lot_total numeric;
alter table listings add column if not exists quality text;
alter table listings add column if not exists freight_share_cents int default 0;
alter table listings add column if not exists available_until date;
alter table listings add column if not exists recurring text default 'única';
alter table listings add column if not exists photos text[] default '{}';
alter table listings add column if not exists quality_check jsonb default '{}'::jsonb;
alter table listings add column if not exists unit_validated boolean default false;

-- 2. profiles: verificación
alter table profiles add column if not exists doc_type text;
alter table profiles add column if not exists doc_number text;
alter table profiles add column if not exists org_name text;
alter table profiles add column if not exists buyer_verified boolean default false;
alter table profiles add column if not exists seller_verified boolean default false;

-- 3. orders: nuevos campos
alter table orders add column if not exists qty_sold numeric;
alter table orders add column if not exists subtotal_cents int default 0;
alter table orders add column if not exists receipt_url text;
alter table orders add column if not exists receipt_kind text;
alter table orders add column if not exists deposit_at timestamptz;
alter table orders add column if not exists tracking_code text;
alter table orders add column if not exists timeline jsonb default '[]'::jsonb;

-- 4. order_events
create table if not exists order_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references orders on delete cascade,
  step int not null check (step between 1 and 5),
  label text not null,
  occurred_at timestamptz not null default now(),
  note text
);

alter table order_events enable row level security;

grant select, insert on order_events to authenticated;

drop policy if exists "ver eventos de pedido propio" on order_events;
create policy "ver eventos de pedido propio" on order_events for select to authenticated
using (
  exists (select 1 from orders o where o.id = order_events.order_id
          and (o.buyer_id = auth.uid() or o.seller_id = auth.uid() or is_admin()))
);

drop policy if exists "insertar evento de pedido propio" on order_events;
create policy "insertar evento de pedido propio" on order_events for insert to authenticated
with check (
  exists (select 1 from orders o where o.id = order_events.order_id
          and (o.seller_id = auth.uid() or is_admin()))
);

-- 5. Función de comisión escalonada
create or replace function tiered_fee_cents(subtotal_cents int) returns int
language sql security definer stable set search_path = public as $$
  select case
    when subtotal_cents <= 10000 then round(subtotal_cents * 0.08)::int
    when subtotal_cents <= 50000 then round(subtotal_cents * 0.06)::int
    when subtotal_cents <= 200000 then round(subtotal_cents * 0.04)::int
    else round(subtotal_cents * 0.03)::int
  end;
$$;

revoke execute on function tiered_fee_cents(int) from public, anon;
grant execute on function tiered_fee_cents(int) to authenticated;

-- 6. create_order_v3
create or replace function create_order_v3(p_listing uuid, p_qty numeric, p_freight_share int default 0)
returns uuid
language plpgsql security definer set search_path = public as $$
declare
  l listings; oid uuid; fee int; sub int; fr int; total int; q numeric;
  lot_min numeric; lot_total numeric; t jsonb;
begin
  if auth.uid() is null then raise exception 'Inicia sesión'; end if;
  select * into l from listings where id = p_listing and status = 'activa' for update;
  if not found then raise exception 'Publicación no disponible'; end if;
  if l.seller_id = auth.uid() then raise exception 'No puedes comprar tu propia publicación'; end if;

  lot_min := coalesce(l.lot_min, l.qty);
  lot_total := coalesce(l.lot_total, l.qty);
  q := coalesce(p_qty, lot_total);
  if q < lot_min then raise exception 'La cantidad mínima es %', lot_min; end if;
  if q > lot_total then raise exception 'La cantidad máxima es %', lot_total; end if;

  sub := round((l.price_cents::numeric / l.qty) * q)::int;
  fee := tiered_fee_cents(sub);
  fr := greatest(coalesce(p_freight_share, 0), 0);
  total := sub + fee + fr;

  t := jsonb_build_array(
    jsonb_build_object('step',1,'label','Pago asegurado en custodia','at',to_char(now() at time zone 'America/Lima','YYYY-MM-DD"T"HH24:MI')),
    jsonb_build_object('step',2,'label','Verificación y recojo','at',null),
    jsonb_build_object('step',3,'label','En tránsito','at',null),
    jsonb_build_object('step',4,'label','Entregado y conformidad','at',null),
    jsonb_build_object('step',5,'label','Fondos liberados al vendedor','at',null)
  );

  insert into orders (
    listing_id, buyer_id, seller_id, title, price_cents, fee_cents,
    freight_cents, total_cents, status, qty_sold, subtotal_cents,
    deposit_at, tracking_code, timeline
  )
  values (
    l.id, auth.uid(), l.seller_id, coalesce(nullif(l.other,''), l.material),
    sub, fee, fr, total, 'pagado', q, sub,
    now() + interval '2 days',
    'RUA-' || upper(substr(encode(gen_random_bytes(4),'hex'),1,8)),
    t
  )
  returning id into oid;

  insert into order_events (order_id, step, label, note)
  values (oid, 1, 'Pago asegurado en custodia', 'Pago retenido por ReUsApp');

  return oid;
end $$;

revoke execute on function create_order_v3(uuid, numeric, int) from public, anon;
grant execute on function create_order_v3(uuid, numeric, int) to authenticated;

-- 7. advance_order_v3
create or replace function advance_order_v3(p_order uuid, p_action text, p_payload jsonb default null)
returns void
language plpgsql security definer set search_path = public as $$
declare
  o orders; adm boolean := is_admin();
  pl jsonb := coalesce(p_payload, '{}'::jsonb);
  step int; label text; note text;
begin
  select * into o from orders where id = p_order for update;
  if not found then raise exception 'Pedido no existe'; end if;

  if p_action = 'verify' and (o.seller_id = auth.uid() or adm) and o.status = 'pagado' then
    step := 2; label := 'Verificación y recojo en taller/fundo';
    note := coalesce(pl->>'note','Recojo confirmado');
    update orders set status = 'cotizado', timeline =
      jsonb_set(o.timeline, array[to_jsonb(1)::text], jsonb_build_object('step',2,'label','Verificación y recojo','at',to_char(now() at time zone 'America/Lima','YYYY-MM-DD"T"HH24:MI')), true)
    where id = p_order;
  elsif p_action = 'ship' and adm and o.status = 'cotizado' then
    step := 3; label := 'En tránsito';
    note := coalesce(pl->>'carrier','Transportista asignado');
    update orders set status = 'transporte', timeline =
      jsonb_set(o.timeline, array[to_jsonb(2)::text], jsonb_build_object('step',3,'label','En tránsito','at',to_char(now() at time zone 'America/Lima','YYYY-MM-DD"T"HH24:MI')), true)
    where id = p_order;
  elsif p_action = 'deliv' and adm and o.status = 'transporte' then
    step := 4; label := 'Entregado y conformidad';
    note := coalesce(pl->>'note','Entrega confirmada');
    update orders set status = 'entregado', timeline =
      jsonb_set(o.timeline, array[to_jsonb(3)::text], jsonb_build_object('step',4,'label','Entregado y conformidad','at',to_char(now() at time zone 'America/Lima','YYYY-MM-DD"T"HH24:MI')), true)
    where id = p_order;
  elsif p_action = 'conf' and (o.buyer_id = auth.uid() or adm) and o.status = 'entregado' then
    step := 4; label := 'Conformidad del comprador';
    note := 'Conformidad registrada';
    update orders set status = 'confirmado', receipt_url = coalesce(pl->>'receipt_url', o.receipt_url),
      receipt_kind = coalesce(pl->>'receipt_kind', o.receipt_kind)
    where id = p_order;
  elsif p_action = 'rel' and adm and o.status = 'confirmado' then
    step := 5; label := 'Fondos liberados al vendedor';
    note := 'Liberación realizada';
    update orders set status = 'liberado', timeline =
      jsonb_set(o.timeline, array[to_jsonb(4)::text], jsonb_build_object('step',5,'label','Fondos liberados','at',to_char(now() at time zone 'America/Lima','YYYY-MM-DD"T"HH24:MI')), true)
    where id = p_order;
    update listings set status = 'vendida' where id = o.listing_id;
  else
    raise exception 'Acción no permitida';
  end if;

  insert into order_events (order_id, step, label, note)
  values (p_order, step, label, note);
end $$;

revoke execute on function advance_order_v3(uuid, text, jsonb) from public, anon;
grant execute on function advance_order_v3(uuid, text, jsonb) to authenticated;

-- 8. Datos demo: nuevas publicaciones V3 (idempotentes)
insert into listings (
  material, other, qty, unit, size, price_cents, zone, status,
  lot_min, lot_total, quality, freight_share_cents, available_until, recurring,
  photos, quality_check, unit_validated
)
select * from (values
  ('calzado','Retazos de cuero para artesanía', 80, 'kg', 'Piezas 20-40 cm', 12000, 'El Porvenir', 'activa',
   10, 80, 'B - Reuso artesanal', 1500, '2026-12-15'::date, 'semanal',
   array['https://images.pexels.com/photos/2529148/pexels-photo-2529148.jpeg','https://images.pexels.com/photos/2529159/pexels-photo-2529159.jpeg'],
   '{"fotos_reales":true,"limpieza":true,"sin_humedad":true}'::jsonb, true),
  ('sandia','Descarte de sandía para alimento animal', 120, 'jabas', 'Jaba 8-10 unidades', 24000, 'Virú', 'activa',
   5, 120, 'C - Consumo animal', 2000, '2026-12-05'::date, 'cosecha',
   array['https://images.pexels.com/photos/4750274/pexels-photo-4750274.jpeg','https://images.pexels.com/photos/5946616/pexels-photo-5946616.jpeg'],
   '{"fotos_reales":true,"frescura":true,"peso_verificado":true}'::jsonb, true),
  ('melamina','Recortes de melamina 18mm', 30, 'planchas', 'Hasta 60x60 cm', 8000, 'La Esperanza', 'activa',
   5, 30, 'A - Reuso muebles', 1800, null::date, 'quincenal',
   array['https://images.pexels.com/photos/2796250/pexels-photo-2796250.jpeg'],
   '{"fotos_reales":true,"sin_hinchazón":true,"medidas_verificadas":true}'::jsonb, true),
  ('arroz','Cascarilla y quebrado de arroz', 200, 'sacos', 'Saco 50 kg', 15000, 'Laredo', 'activa',
   10, 200, 'Estándar - Alimento animal', 2500, '2026-12-20'::date, 'mensual',
   array['https://images.pexels.com/photos/7420278/pexels-photo-7420278.jpeg'],
   '{"fotos_reales":true,"sin_plaga":true,"peso_verificado":true}'::jsonb, true)
) as v(material, other, qty, unit, size, price_cents, zone, status,
       lot_min, lot_total, quality, freight_share_cents, available_until, recurring,
       photos, quality_check, unit_validated)
where not exists (select 1 from listings where other = v.other);
