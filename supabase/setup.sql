-- GREEN LINE — база для админки (Supabase). Выполнить один раз в SQL Editor проекта (или через Management API).
-- Товары, настройки витрины и заказы с сайта. Себестоимость сюда НЕ записывать: всё, что в products, видят все.
--
-- Кто что может:
--   посетители (anon)  — читать видимые товары и настройки; добавлять заказы (только добавлять, не читать);
--   админ              — всё; админ = пользователь Auth, чей id есть в таблице admins.
-- Права на таблицы выдаются явно (grant): в проекте не полагаемся на автоматические.

-- ---------- админы ----------
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);
alter table public.admins enable row level security;   -- политик нет: читает только функция ниже

create or replace function public.is_admin() returns boolean
  language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.admins where user_id = auth.uid()) $$;

-- ---------- товары ----------
-- v — варианты, как в assets/products.js: [{ "name": "Чёрные" | null, "img": "hoco-w63-black" | "https://…", "code": "PR-196",
--      "price": 250000 | null, "from": true | false }]
create table if not exists public.products (
  id         text primary key check (id ~ '^[a-z0-9][a-z0-9-]{0,59}$'),
  brand      text not null default '' check (length(brand) <= 60),
  name       text not null check (length(name) between 1 and 200),
  cat        text not null check (length(cat) between 1 and 60),
  note       text not null default '' check (length(note) <= 300),
  price      integer check (price >= 0),
  price_from boolean not null default false,
  v          jsonb not null check (jsonb_typeof(v) = 'array' and jsonb_array_length(v) between 1 and 60),
  hidden     boolean not null default false,
  is_new     boolean not null default false,
  sort       integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists products_sort on public.products (sort, id);

create or replace function public.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products for each row execute function public.touch_updated_at();

alter table public.products enable row level security;
drop policy if exists products_read on public.products;
create policy products_read on public.products for select to anon, authenticated using (not hidden or public.is_admin());
drop policy if exists products_admin on public.products;
create policy products_admin on public.products for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------- настройки ----------
-- shop: { featured, station, telegram, address, phone } — как объект SHOP в assets/gl.js;
-- categories: ["Наушники", …] — порядок категорий на сайте.
create table if not exists public.settings (
  key        text primary key check (key ~ '^[a-z_]{1,40}$'),
  value      jsonb not null,
  updated_at timestamptz not null default now()
);
drop trigger if exists settings_touch on public.settings;
create trigger settings_touch before update on public.settings for each row execute function public.touch_updated_at();
alter table public.settings enable row level security;
drop policy if exists settings_read on public.settings;
create policy settings_read on public.settings for select to anon, authenticated using (true);
drop policy if exists settings_admin on public.settings;
create policy settings_admin on public.settings for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------- заказы ----------
-- Заказ записывается, когда покупатель нажал «Оформить» на сайте; дальше он должен отправить сообщение в Telegram
-- (может и не отправить — поэтому в админке это «оформлен на сайте», а не «получен»).
create table if not exists public.orders (
  id         bigint generated always as identity primary key,
  num        text not null unique check (num ~ '^GL-[0-9A-Z]{4,12}$'),
  created_at timestamptz not null default now(),
  items      jsonb not null check (jsonb_typeof(items) = 'array' and jsonb_array_length(items) between 1 and 60 and length(items::text) < 20000),
  total      integer check (total >= 0),
  unpriced   boolean not null default false,
  comment    text not null default '' check (length(comment) <= 1000),
  lang       text not null default 'ru' check (lang in ('ru', 'uz', 'en')),
  status     text not null default 'new' check (status in ('new', 'work', 'done', 'cancel')),
  admin_note text not null default '' check (length(admin_note) <= 1000)
);
create index if not exists orders_created on public.orders (created_at desc);
alter table public.orders enable row level security;
drop policy if exists orders_insert on public.orders;
create policy orders_insert on public.orders for insert to anon, authenticated with check (status = 'new' and admin_note = '');
drop policy if exists orders_admin_read on public.orders;
create policy orders_admin_read on public.orders for select to authenticated using (public.is_admin());
drop policy if exists orders_admin_update on public.orders;
create policy orders_admin_update on public.orders for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists orders_admin_delete on public.orders;
create policy orders_admin_delete on public.orders for delete to authenticated using (public.is_admin());

-- ---------- права ----------
revoke all on public.admins, public.products, public.settings, public.orders from anon, authenticated;
grant usage on schema public to anon, authenticated;
grant select on public.products, public.settings to anon, authenticated;
grant insert, update, delete on public.products, public.settings to authenticated;
grant insert on public.orders to anon, authenticated;
grant select, update, delete on public.orders to authenticated;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------- фото товаров (Storage) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('products', 'products', true, 5242880, array['image/webp', 'image/png', 'image/jpeg'])
on conflict (id) do update set public = true, file_size_limit = 5242880, allowed_mime_types = array['image/webp', 'image/png', 'image/jpeg'];

drop policy if exists products_img_admin_read on storage.objects;
create policy products_img_admin_read on storage.objects for select to authenticated using (bucket_id = 'products' and public.is_admin());
drop policy if exists products_img_admin_insert on storage.objects;
create policy products_img_admin_insert on storage.objects for insert to authenticated with check (bucket_id = 'products' and public.is_admin());
drop policy if exists products_img_admin_update on storage.objects;
create policy products_img_admin_update on storage.objects for update to authenticated using (bucket_id = 'products' and public.is_admin());
drop policy if exists products_img_admin_delete on storage.objects;
create policy products_img_admin_delete on storage.objects for delete to authenticated using (bucket_id = 'products' and public.is_admin());

select 'ГОТОВО' as status;
