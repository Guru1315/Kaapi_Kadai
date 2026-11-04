-- ════════════════════════════════════════════════════════════════════════════
--  Kaapi Kadai · "Madras 1983" expansion
--  Run this AFTER schema.sql (SQL Editor > New query > paste > Run).
--  Safe on a database that already has live data: it only adds tables, columns,
--  policies and functions, and it can be run again without errors.
--
--  Adds:
--    categories ......... menu sections (Kaapi Podi, Pathiram, Tiffin, Inippu)
--    products  .......... Tamil name, description, category, stock, artwork, tag
--    profiles  .......... name, phone, delivery address, Kaapi Points
--    orders    .......... status, bill breakdown, coupon, note, address snapshot
--    order_events ....... status history for the order tracker
--    reviews ............ 1–5 stars, only for things you have bought
--    wishlist ........... "favourites" hearts
--    coupons ............ discount codes shown on the offers board
--    place_order(), cancel_order(), set_order_status(), admin_stats()
-- ════════════════════════════════════════════════════════════════════════════

-- ─── Categories ────────────────────────────────────────────────────────────
create table if not exists public.categories (
  slug       text primary key check (slug ~ '^[a-z-]{2,30}$'),
  name       text not null check (char_length(name) between 1 and 40),
  tamil_name text check (char_length(tamil_name) <= 40),
  blurb      text check (char_length(blurb) <= 80),
  sort       integer not null default 0
);

insert into public.categories (slug, name, tamil_name, blurb, sort) values
  ('coffee',  'Kaapi Podi',  'காபித் தூள்',      'Fresh-ground, roasted in Mylapore', 1),
  ('vessels', 'Pathiram',    'பாத்திரங்கள்',     'Brass & steel, built for life',     2),
  ('snacks',  'Tiffin Box',  'நொறுக்குத் தீனி', 'Crunchy companions to kaapi',       3),
  ('sweets',  'Inippu',      'இனிப்புகள்',       'Ghee-rich, grandmother approved',   4)
on conflict (slug) do nothing;

alter table public.categories enable row level security;
drop policy if exists "read categories" on public.categories;
create policy "read categories" on public.categories for select to authenticated using (true);
drop policy if exists "admin manages categories" on public.categories;
create policy "admin manages categories" on public.categories for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ─── Products: richer menu cards ──────────────────────────────────────────
alter table public.products
  add column if not exists category    text references public.categories(slug) on update cascade on delete set null,
  add column if not exists tamil_name  text,
  add column if not exists description text,
  add column if not exists stock       integer not null default 100,
  add column if not exists is_active   boolean not null default true,
  add column if not exists art         text not null default 'tumbler',
  add column if not exists tag         text,
  add column if not exists updated_at  timestamptz not null default now();

do $$ begin
  alter table public.products add constraint products_tamil_len check (char_length(tamil_name) <= 60);
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.products add constraint products_desc_len check (char_length(description) <= 400);
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.products add constraint products_stock_range check (stock between 0 and 100000);
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.products add constraint products_art_kind
    check (art in ('tumbler','filter','powder','davara','murukku','sweet','kettle','gift'));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.products add constraint products_tag_len check (char_length(tag) <= 20);
exception when duplicate_object then null; end $$;

create index if not exists products_category_idx on public.products (category);

create or replace function public.touch_updated_at() returns trigger
language plpgsql as $$ begin new.updated_at = now(); return new; end $$;

drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();

-- Fill in the four original products, then add the rest of the menu.
update public.products set category = 'coffee', art = 'powder', tag = 'Signature',
  tamil_name = 'பீபெர்ரி ஃபில்டர் காபி',
  description = 'Round peaberry beans, medium-dark roast. Brews a thick, aromatic decoction.'
  where name = 'Peaberry Filter Coffee' and category is null;
update public.products set category = 'coffee', art = 'powder', tag = 'Classic',
  tamil_name = 'சிக்கரி கலவை 80:20',
  description = 'The Madras house blend: 80% coffee, 20% chicory for that strong, frothy degree kaapi.'
  where name = 'Chicory Blend 80:20' and category is null;
update public.products set category = 'vessels', art = 'davara',
  tamil_name = 'பித்தளை டவரா செட்',
  description = 'Hand-beaten brass tumbler and davara. Pour high, pour long, get the froth.'
  where name = 'Brass Davara Set' and category is null;
update public.products set category = 'vessels', art = 'filter',
  tamil_name = 'எவர்சில்வர் காபி ஃபில்டர்',
  description = 'Two-tier stainless steel filter with a pressing disc. Makes four strong cups.'
  where name = 'Steel Coffee Filter' and category is null;

insert into public.products (name, unit, price_inr, category, art, tag, tamil_name, description, stock)
select v.* from (values
  ('Kumbakonam Degree Blend', '250 g', 290, 'coffee', 'powder', 'Bestseller',
   'கும்பகோணம் டிகிரி காபி', 'Bold, dark and made for fresh cow''s milk. A Thanjavur delta favourite.', 60),
  ('Pure Plantation A',       '500 g', 520, 'coffee', 'powder', null,
   'பிளான்டேஷன் ஏ', 'No chicory. Single-estate Arabica from the Shevaroy hills.', 40),
  ('Brass Kaapi Kettle',      '1 litre', 980, 'vessels', 'kettle', 'Heirloom',
   'பித்தளை கெட்டில்', 'Tin-lined brass kettle for boiling milk the old way.', 12),
  ('Kai Murukku',             '200 g', 140, 'snacks', 'murukku', 'Crunchy',
   'கை முறுக்கு', 'Hand-twisted rice murukku, fried in groundnut oil. Dunk-friendly.', 80),
  ('Ribbon Pakoda',           '200 g', 120, 'snacks', 'murukku', null,
   'ரிப்பன் பக்கோடா', 'Flat, spicy ribbons of besan and rice flour.', 80),
  ('Thattai',                 '200 g', 110, 'snacks', 'murukku', null,
   'தட்டை', 'Crisp rice crackers with chana dal and curry leaves.', 70),
  ('Mysore Pak',              '250 g', 260, 'sweets', 'sweet', 'Pure Ghee',
   'மைசூர் பாக்', 'Soft, melt-in-the-mouth ghee Mysore Pak. Made on Fridays.', 30),
  ('Kaapi Gift Box',          'Box of 3', 899, 'sweets', 'gift', 'Gift',
   'காபி பரிசுப் பெட்டி', 'Peaberry powder, a steel tumbler and Mysore Pak in a tin box with a brass latch.', 15)
) as v(name, unit, price_inr, category, art, tag, tamil_name, description, stock)
where not exists (select 1 from public.products p where p.name = v.name);

-- ─── Profiles: who you are and where the kaapi goes ───────────────────────
alter table public.profiles
  add column if not exists full_name    text,
  add column if not exists phone        text,
  add column if not exists address      text,
  add column if not exists pincode      text,
  add column if not exists kaapi_points integer not null default 0,
  add column if not exists created_at   timestamptz not null default now();

do $$ begin
  alter table public.profiles add constraint profiles_name_len check (char_length(full_name) <= 80);
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.profiles add constraint profiles_phone_fmt check (phone ~ '^[0-9+ -]{7,16}$');
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.profiles add constraint profiles_address_len check (char_length(address) <= 300);
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.profiles add constraint profiles_pincode_fmt check (pincode ~ '^[0-9]{6}$');
exception when duplicate_object then null; end $$;

-- New sign-ups get their Google name if there is one.
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, left(coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'), 80))
  on conflict (id) do nothing;
  return new;
end $$;

-- Users may edit their contact details, never their role or points.
revoke update on public.profiles from authenticated, anon;
grant update (full_name, phone, address, pincode) on public.profiles to authenticated;

drop policy if exists "update own profile" on public.profiles;
create policy "update own profile" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());
drop policy if exists "admin reads profiles" on public.profiles;
create policy "admin reads profiles" on public.profiles for select to authenticated
  using (public.is_admin());

-- ─── Orders: status, bill breakdown, delivery snapshot ────────────────────
alter table public.orders
  add column if not exists status        text not null default 'placed',
  add column if not exists subtotal_inr  integer,
  add column if not exists discount_inr  integer not null default 0,
  add column if not exists delivery_inr  integer not null default 0,
  add column if not exists coupon_code   text,
  add column if not exists note          text,
  add column if not exists ship_name     text,
  add column if not exists ship_phone    text,
  add column if not exists ship_address  text,
  add column if not exists points_earned integer not null default 0,
  add column if not exists updated_at    timestamptz not null default now();

do $$ begin
  alter table public.orders add constraint orders_status_kind
    check (status in ('placed','brewing','out_for_delivery','delivered','cancelled'));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.orders add constraint orders_note_len check (char_length(note) <= 200);
exception when duplicate_object then null; end $$;

update public.orders set subtotal_inr = total_inr where subtotal_inr is null;
create index if not exists orders_user_idx on public.orders (user_id, created_at desc);
create index if not exists orders_status_idx on public.orders (status);

drop trigger if exists orders_touch on public.orders;
create trigger orders_touch before update on public.orders
  for each row execute function public.touch_updated_at();

alter table public.order_items
  add column if not exists product_id uuid references public.products on delete set null;
create index if not exists order_items_order_idx on public.order_items (order_id);
create index if not exists order_items_product_idx on public.order_items (product_id);

drop policy if exists "admin reads orders" on public.orders;
create policy "admin reads orders" on public.orders for select to authenticated using (public.is_admin());
drop policy if exists "admin reads order lines" on public.order_items;
create policy "admin reads order lines" on public.order_items for select to authenticated using (public.is_admin());

-- ─── Order events: the tracker timeline ───────────────────────────────────
create table if not exists public.order_events (
  id         bigint generated always as identity primary key,
  order_id   uuid not null references public.orders on delete cascade,
  status     text not null,
  created_at timestamptz not null default now()
);
create index if not exists order_events_order_idx on public.order_events (order_id, created_at);
alter table public.order_events enable row level security;

drop policy if exists "read own order events" on public.order_events;
create policy "read own order events" on public.order_events for select to authenticated
  using (public.is_admin() or exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));
-- No insert policy: events are written only by the functions below.

-- Orders placed before this upgrade get a starting point on their timeline.
insert into public.order_events (order_id, status, created_at)
select o.id, 'placed', o.created_at from public.orders o
where not exists (select 1 from public.order_events e where e.order_id = o.id);

-- ─── Reviews ──────────────────────────────────────────────────────────────
create table if not exists public.reviews (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products on delete cascade,
  user_id     uuid not null default auth.uid() references auth.users on delete cascade,
  author_name text,
  rating      integer not null check (rating between 1 and 5),
  comment     text check (char_length(comment) <= 300),
  created_at  timestamptz not null default now(),
  unique (product_id, user_id)
);
create index if not exists reviews_product_idx on public.reviews (product_id);
alter table public.reviews enable row level security;

create or replace function public.has_bought(p_product uuid) returns boolean
language sql security definer stable set search_path = public as $$
  select exists (
    select 1 from order_items i join orders o on o.id = i.order_id
    where o.user_id = auth.uid() and i.product_id = p_product and o.status <> 'cancelled');
$$;

-- The reviewer's display name is copied from their profile, so others never read profiles.
create or replace function public.review_author() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.user_id := auth.uid();
  select coalesce(nullif(split_part(full_name, ' ', 1), ''), 'Kaapi lover')
    into new.author_name from profiles where id = auth.uid();
  return new;
end $$;
drop trigger if exists reviews_author on public.reviews;
create trigger reviews_author before insert or update on public.reviews
  for each row execute function public.review_author();

drop policy if exists "read reviews" on public.reviews;
create policy "read reviews" on public.reviews for select to authenticated using (true);
drop policy if exists "review what you bought" on public.reviews;
create policy "review what you bought" on public.reviews for insert to authenticated
  with check (user_id = auth.uid() and public.has_bought(product_id));
drop policy if exists "edit own review" on public.reviews;
create policy "edit own review" on public.reviews for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "delete own review" on public.reviews;
create policy "delete own review" on public.reviews for delete to authenticated
  using (user_id = auth.uid() or public.is_admin());

create or replace view public.product_ratings with (security_invoker = true) as
  select product_id, round(avg(rating)::numeric, 1) as avg_rating, count(*)::int as review_count
  from public.reviews group by product_id;

-- ─── Wishlist ─────────────────────────────────────────────────────────────
create table if not exists public.wishlist (
  user_id    uuid not null default auth.uid() references auth.users on delete cascade,
  product_id uuid not null references public.products on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, product_id)
);
alter table public.wishlist enable row level security;
drop policy if exists "own wishlist" on public.wishlist;
create policy "own wishlist" on public.wishlist for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ─── Coupons ──────────────────────────────────────────────────────────────
create table if not exists public.coupons (
  code             text primary key check (code ~ '^[A-Z0-9]{3,16}$'),
  description      text check (char_length(description) <= 80),
  percent_off      integer not null check (percent_off between 1 and 90),
  min_order_inr    integer not null default 0 check (min_order_inr >= 0),
  max_discount_inr integer not null default 500 check (max_discount_inr >= 1),
  active           boolean not null default true,
  expires_at       timestamptz,
  created_at       timestamptz not null default now()
);
alter table public.coupons enable row level security;
drop policy if exists "read live coupons" on public.coupons;
create policy "read live coupons" on public.coupons for select to authenticated
  using (public.is_admin() or (active and (expires_at is null or expires_at > now())));
drop policy if exists "admin manages coupons" on public.coupons;
create policy "admin manages coupons" on public.coupons for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

insert into public.coupons (code, description, percent_off, min_order_inr, max_discount_inr) values
  ('MADRAS83', '15% off on orders above ₹300', 15, 300, 150),
  ('DEGREE10', '10% off, no minimum',          10,   0, 100)
on conflict (code) do nothing;

-- ─── Checkout ─────────────────────────────────────────────────────────────
-- Prices, stock, discount and delivery are all worked out here from the
-- database; the browser only says which coupon it wants to try.
drop function if exists public.place_order();
create or replace function public.place_order(p_coupon text default null, p_note text default null)
returns uuid
language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  prof profiles%rowtype;
  cp coupons%rowtype;
  line record;
  sub integer; disc integer := 0; deliv integer; tot integer; pts integer; oid uuid;
begin
  if me is null then raise exception 'not signed in'; end if;

  select * into prof from profiles where id = me;
  if prof.address is null or prof.phone is null then
    raise exception 'add your phone and delivery address first';
  end if;

  -- Lock the products in the cart so two orders can't oversell the last packet.
  for line in
    select p.id, p.name, p.stock, p.is_active, c.qty
    from cart_items c join products p on p.id = c.product_id
    where c.user_id = me for update of p
  loop
    if not line.is_active then raise exception '% is no longer on the menu', line.name; end if;
    if line.stock < line.qty then raise exception 'only % left of %', line.stock, line.name; end if;
  end loop;

  select coalesce(sum(p.price_inr * c.qty), 0) into sub
    from cart_items c join products p on p.id = c.product_id where c.user_id = me;
  if sub = 0 then raise exception 'cart is empty'; end if;

  if p_coupon is not null and length(trim(p_coupon)) > 0 then
    select * into cp from coupons
      where code = upper(trim(p_coupon)) and active and (expires_at is null or expires_at > now());
    if not found then raise exception 'that coupon is not valid'; end if;
    if sub < cp.min_order_inr then raise exception 'coupon needs a ₹% order', cp.min_order_inr; end if;
    disc := least(sub * cp.percent_off / 100, cp.max_discount_inr);
  end if;

  deliv := case when sub - disc >= 499 then 0 else 40 end;
  tot   := sub - disc + deliv;
  pts   := tot / 10;

  insert into orders (user_id, total_inr, subtotal_inr, discount_inr, delivery_inr, coupon_code,
                      note, ship_name, ship_phone, ship_address, points_earned)
  values (me, tot, sub, disc, deliv, cp.code, left(p_note, 200),
          prof.full_name, prof.phone, prof.address || coalesce(' – ' || prof.pincode, ''), pts)
  returning id into oid;

  insert into order_items (order_id, product_id, name, price_inr, qty)
    select oid, p.id, p.name, p.price_inr, c.qty
    from cart_items c join products p on p.id = c.product_id where c.user_id = me;

  update products p set stock = p.stock - c.qty
    from cart_items c where c.product_id = p.id and c.user_id = me;

  insert into order_events (order_id, status) values (oid, 'placed');
  update profiles set kaapi_points = kaapi_points + pts where id = me;
  delete from cart_items where user_id = me;
  return oid;
end $$;
revoke all on function public.place_order(text, text) from public, anon;
grant execute on function public.place_order(text, text) to authenticated;

-- Customers can cancel only while the order is still 'placed'.
create or replace function public.cancel_order(p_order uuid) returns void
language plpgsql security definer set search_path = public as $$
declare o orders%rowtype;
begin
  select * into o from orders where id = p_order and user_id = auth.uid() for update;
  if not found then raise exception 'order not found'; end if;
  if o.status <> 'placed' then raise exception 'this order can no longer be cancelled, it is already %', replace(o.status, '_', ' '); end if;
  update orders set status = 'cancelled' where id = o.id;
  update products p set stock = p.stock + i.qty from order_items i
    where i.order_id = o.id and i.product_id = p.id;
  update profiles set kaapi_points = greatest(kaapi_points - o.points_earned, 0) where id = o.user_id;
  insert into order_events (order_id, status) values (o.id, 'cancelled');
end $$;
revoke all on function public.cancel_order(uuid) from public, anon;
grant execute on function public.cancel_order(uuid) to authenticated;

-- Owner moves an order along: placed → brewing → out_for_delivery → delivered.
create or replace function public.set_order_status(p_order uuid, p_status text) returns void
language plpgsql security definer set search_path = public as $$
declare o orders%rowtype;
begin
  if not public.is_admin() then raise exception 'owners only'; end if;
  select * into o from orders where id = p_order for update;
  if not found then raise exception 'order not found'; end if;
  if o.status = p_status then return; end if;
  if o.status = 'cancelled' then raise exception 'order was cancelled'; end if;
  update orders set status = p_status where id = o.id;
  if p_status = 'cancelled' then
    update products p set stock = p.stock + i.qty from order_items i
      where i.order_id = o.id and i.product_id = p.id;
    update profiles set kaapi_points = greatest(kaapi_points - o.points_earned, 0) where id = o.user_id;
  end if;
  insert into order_events (order_id, status) values (o.id, p_status);
end $$;
revoke all on function public.set_order_status(uuid, text) from public, anon;
grant execute on function public.set_order_status(uuid, text) to authenticated;

-- One call for the owner's dashboard tiles and charts.
create or replace function public.admin_stats() returns json
language plpgsql security definer stable set search_path = public as $$
declare result json;
begin
  if not public.is_admin() then raise exception 'owners only'; end if;
  select json_build_object(
    'revenue_total',  (select coalesce(sum(total_inr), 0) from orders where status <> 'cancelled'),
    'revenue_today',  (select coalesce(sum(total_inr), 0) from orders
                        where status <> 'cancelled' and created_at >= date_trunc('day', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata'),
    'orders_today',   (select count(*) from orders
                        where created_at >= date_trunc('day', now() at time zone 'Asia/Kolkata') at time zone 'Asia/Kolkata'),
    'orders_pending', (select count(*) from orders where status in ('placed','brewing','out_for_delivery')),
    'customers',      (select count(*) from profiles where role = 'customer'),
    'low_stock',      (select count(*) from products where is_active and stock < 10),
    'avg_rating',     (select round(avg(rating)::numeric, 1) from reviews),
    'last7', (
      select json_agg(json_build_object('day', d::date, 'total', coalesce(t.total, 0)) order by d)
      from generate_series((now() at time zone 'Asia/Kolkata')::date - 6, (now() at time zone 'Asia/Kolkata')::date, interval '1 day') d
      left join (
        select (created_at at time zone 'Asia/Kolkata')::date as day, sum(total_inr) as total
        from orders where status <> 'cancelled' group by 1
      ) t on t.day = d::date),
    'best_sellers', (
      select coalesce(json_agg(b), '[]'::json) from (
        select i.name, sum(i.qty)::int as qty, sum(i.qty * i.price_inr)::int as revenue
        from order_items i join orders o on o.id = i.order_id
        where o.status <> 'cancelled' group by i.name order by 2 desc limit 5) b),
    'recent_reviews', (
      select coalesce(json_agg(r), '[]'::json) from (
        select rv.author_name, rv.rating, rv.comment, rv.created_at, p.name as product
        from reviews rv join products p on p.id = rv.product_id
        order by rv.created_at desc limit 5) r)
  ) into result;
  return result;
end $$;
revoke all on function public.admin_stats() from public, anon;
grant execute on function public.admin_stats() to authenticated;
