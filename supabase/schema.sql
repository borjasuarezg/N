-- ============================================================
-- Esquema Supabase — SaaS de Agents de Voz para restaurantes
-- Ejecutar en el SQL Editor de Supabase (compatible con reintentos)
-- ============================================================

create extension if not exists pgcrypto;

-- ------------------------------------------------------------
-- Tabla: menu_items (carta y stock en tiempo real)
-- ------------------------------------------------------------
create table if not exists public.menu_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  price numeric(10, 2) not null check (price >= 0),
  is_available boolean not null default true,
  updated_at timestamptz not null default now()
);

create index if not exists menu_items_category_idx on public.menu_items (category);

-- ------------------------------------------------------------
-- Tabla: orders (pedidos tomados por el agente de voz)
-- ------------------------------------------------------------
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number serial not null unique,
  customer_name text not null default 'Cliente',
  customer_phone text not null default '',
  items_summary text not null default '',
  total_price numeric(10, 2) not null default 0 check (total_price >= 0),
  delivery_type text not null default 'recoger' check (delivery_type in ('recoger', 'domicilio')),
  delivery_address text not null default '',
  status text not null default 'pendiente' check (status in ('pendiente', 'en_cocina', 'listo', 'en_camino', 'entregado')),
  transcript text not null default '',
  recording_url text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists orders_created_at_idx on public.orders (created_at desc);
create index if not exists orders_status_idx on public.orders (status);

-- ------------------------------------------------------------
-- Trigger para mantener updated_at al editar la carta
-- ------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists menu_items_set_updated_at on public.menu_items;
create trigger menu_items_set_updated_at
before update on public.menu_items
for each row execute function public.set_updated_at();

-- ------------------------------------------------------------
-- Datos de ejemplo: pizzería española
-- ------------------------------------------------------------
insert into public.menu_items (name, category, price, is_available)
values
  ('Pizza Margherita', 'Pizzas', 9.50, true),
  ('Pizza Cuatro Quesos', 'Pizzas', 12.50, true),
  ('Pizza Pepperoni', 'Pizzas', 11.50, true),
  ('Pizza Vegetal', 'Pizzas', 11.00, true),
  ('Queso Gorgonzola (extra)', 'Extras', 2.50, false),
  ('Coca-Cola 33 cl', 'Bebidas', 2.20, true),
  ('Agua mineral 50 cl', 'Bebidas', 1.80, true),
  ('Tiramisú casero', 'Postres', 4.50, true)
on conflict do nothing;

-- ------------------------------------------------------------
-- Seguridad: RLS activo con políticas permisivas.
-- La Service Role key bypassa RLS y se usa en las API routes.
-- ------------------------------------------------------------
alter table public.menu_items enable row level security;
alter table public.orders enable row level security;

drop policy if exists "menu_items_select" on public.menu_items;
drop policy if exists "menu_items_insert" on public.menu_items;
drop policy if exists "menu_items_update" on public.menu_items;
drop policy if exists "menu_items_delete" on public.menu_items;

create policy "menu_items_select" on public.menu_items
  for select to anon, authenticated using (true);
create policy "menu_items_insert" on public.menu_items
  for insert to anon, authenticated with check (true);
create policy "menu_items_update" on public.menu_items
  for update to anon, authenticated using (true) with check (true);
create policy "menu_items_delete" on public.menu_items
  for delete to anon, authenticated using (true);

drop policy if exists "orders_select" on public.orders;
drop policy if exists "orders_insert" on public.orders;
drop policy if exists "orders_update" on public.orders;
drop policy if exists "orders_delete" on public.orders;

create policy "orders_select" on public.orders
  for select to anon, authenticated using (true);
create policy "orders_insert" on public.orders
  for insert to anon, authenticated with check (true);
create policy "orders_update" on public.orders
  for update to anon, authenticated using (true) with check (true);
create policy "orders_delete" on public.orders
  for delete to anon, authenticated using (true);

-- ------------------------------------------------------------
-- Realtime: publicar cambios de orders (INSERT y UPDATE)
-- ------------------------------------------------------------
alter table public.orders replica identity full;

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'orders'
  ) then
    alter publication supabase_realtime add table public.orders;
  end if;
end $$;
