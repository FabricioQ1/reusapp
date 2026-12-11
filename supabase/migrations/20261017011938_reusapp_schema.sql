/*
# ReUsApp · esquema de base de datos

## Tablas
- profiles: perfil de usuario (id, full_name, phone, role, verified, created_at)
- listings: publicaciones de sobrantes (material, qty, unit, size, price_cents, zone, status)
- orders: pedidos (listing_id, buyer_id, seller_id, title, price_cents, fee_cents, freight_cents, total_cents, status)

## Funciones
- is_admin(): verifica si el usuario actual es admin
- handle_new_user(): trigger que crea perfil al registrarse
- create_order(p_listing): crea pedido calculando comisión 6%
- advance_order(p_order, p_action, p_freight): avanza estado del pedido

## Seguridad
- RLS en todas las tablas
- Políticas: perfil propio, ver/publicar/borrar listings, ver orders
- Funciones SECURITY DEFINER con execute solo a authenticated
*/

create table profiles (
  id uuid primary key references auth.users on delete cascade,
  full_name text, phone text,
  role text not null default 'user' check (role in ('user','carrier','admin')),
  verified boolean not null default false,
  created_at timestamptz not null default now()
);

create table listings (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid references auth.users,
  material text not null check (material in ('melamina','calzado','cana','sandia','arroz','otro')),
  other text, qty numeric not null check (qty > 0), unit text, size text,
  price_cents int not null check (price_cents > 0),
  zone text not null,
  status text not null default 'activa' check (status in ('activa','reservada','vendida')),
  created_at timestamptz not null default now()
);

create table orders (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid references listings,
  buyer_id uuid not null references auth.users,
  seller_id uuid references auth.users,
  title text not null,
  price_cents int not null, fee_cents int not null,
  freight_cents int not null default 0, total_cents int not null,
  status text not null default 'creado' check (status in ('creado','cotizado','pagado','transporte','entregado','confirmado','liberado')),
  created_at timestamptz not null default now()
);

create or replace function is_admin() returns boolean
language sql security definer stable set search_path = public as
$$ select exists (select 1 from profiles where id = auth.uid() and role = 'admin') $$;

create or replace function handle_new_user() returns trigger
language plpgsql security definer set search_path = public as
$$ begin
  insert into profiles (id, full_name) values (new.id, new.raw_user_meta_data->>'full_name');
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function handle_new_user();

alter table profiles enable row level security;
alter table listings enable row level security;
alter table orders enable row level security;

drop policy if exists "perfil propio" on profiles;
create policy "perfil propio" on profiles for select using (id = auth.uid() or is_admin());
revoke update on profiles from authenticated, anon;
grant update (full_name, phone) on profiles to authenticated;
drop policy if exists "editar perfil propio" on profiles;
create policy "editar perfil propio" on profiles for update using (id = auth.uid());

drop policy if exists "ver publicaciones" on listings;
create policy "ver publicaciones" on listings for select to anon, authenticated
  using (status = 'activa' or seller_id = auth.uid() or is_admin());
drop policy if exists "publicar" on listings;
create policy "publicar" on listings for insert to authenticated with check (seller_id = auth.uid());
drop policy if exists "borrar propia" on listings;
create policy "borrar propia" on listings for delete to authenticated
  using (seller_id = auth.uid() and status = 'activa');

drop policy if exists "ver pedidos" on orders;
create policy "ver pedidos" on orders for select to authenticated
  using (buyer_id = auth.uid() or seller_id = auth.uid() or is_admin());

create or replace function create_order(p_listing uuid) returns uuid
language plpgsql security definer set search_path = public as $$
declare l listings; oid uuid; fee int;
begin
  if auth.uid() is null then raise exception 'Inicia sesión'; end if;
  select * into l from listings where id = p_listing and status = 'activa' for update;
  if not found then raise exception 'Publicación no disponible'; end if;
  if l.seller_id = auth.uid() then raise exception 'No puedes comprar tu propia publicación'; end if;
  fee := round(l.price_cents * 0.06);
  insert into orders (listing_id, buyer_id, seller_id, title, price_cents, fee_cents, total_cents)
  values (l.id, auth.uid(), l.seller_id, coalesce(nullif(l.other, ''), l.material), l.price_cents, fee, l.price_cents + fee)
  returning id into oid;
  update listings set status = 'reservada' where id = l.id;
  return oid;
end $$;

create or replace function advance_order(p_order uuid, p_action text, p_freight int default 0) returns void
language plpgsql security definer set search_path = public as $$
declare o orders; adm boolean := is_admin(); fr int := greatest(coalesce(p_freight, 0), 0);
begin
  select * into o from orders where id = p_order for update;
  if not found then raise exception 'Pedido no existe'; end if;
  if p_action = 'cot' and adm and o.status = 'creado' then
    update orders set status = 'cotizado', freight_cents = fr, total_cents = price_cents + fee_cents + fr where id = p_order;
  elsif p_action = 'pay' and (o.buyer_id = auth.uid() or adm) and o.status = 'cotizado' then
    update orders set status = 'pagado' where id = p_order;
  elsif p_action = 'ship' and adm and o.status = 'pagado' then
    update orders set status = 'transporte' where id = p_order;
  elsif p_action = 'deliv' and adm and o.status = 'transporte' then
    update orders set status = 'entregado' where id = p_order;
  elsif p_action = 'conf' and (o.buyer_id = auth.uid() or adm) and o.status = 'entregado' then
    update orders set status = 'confirmado' where id = p_order;
  elsif p_action = 'rel' and adm and o.status = 'confirmado' then
    update orders set status = 'liberado' where id = p_order;
    update listings set status = 'vendida' where id = o.listing_id;
  else
    raise exception 'Acción no permitida';
  end if;
end $$;

revoke execute on function create_order(uuid), advance_order(uuid, text, int) from public, anon;
grant execute on function create_order(uuid), advance_order(uuid, text, int) to authenticated;

insert into listings (material, qty, unit, size, price_cents, zone) values
 ('melamina', 12, 'piezas', 'Hasta 80 x 60 cm', 4500, 'La Esperanza'),
 ('calzado', 15, 'kg', 'Piezas de 20 x 15 cm', 3000, 'El Porvenir'),
 ('cana', 2, 'toneladas', null, 5000, 'Chicama'),
 ('sandia', 800, 'kg', null, 28000, 'Virú'),
 ('arroz', 40, 'sacos', null, 12000, 'Laredo'),
 ('melamina', 6, 'tableros', '244 x 122 cm', 9000, 'Trujillo')
on conflict do nothing;
