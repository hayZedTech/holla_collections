-- =============================================================================
-- Holla Collections — Supabase Database Schema (Full)
-- Run this in your Supabase SQL Editor (https://supabase.com/dashboard)
-- =============================================================================

create extension if not exists "pgcrypto";

-- 1. CATEGORIES
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text,
  image_url text,
  image_public_id text,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_categories_slug on public.categories (slug);
create index if not exists idx_categories_display_order on public.categories (display_order);

-- 2. PRODUCTS
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  price numeric(12, 2) not null check (price >= 0),
  compare_at_price numeric(12, 2) check (compare_at_price is null or compare_at_price >= 0),
  stock integer not null default 0 check (stock >= 0),
  category_id uuid references public.categories (id) on delete set null,
  images jsonb not null default '[]'::jsonb,
  sizes text[] not null default '{}'::text[],
  colors text[] not null default '{}'::text[],
  is_featured boolean not null default false,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_products_slug on public.products (slug);
create index if not exists idx_products_category_id on public.products (category_id);
create index if not exists idx_products_active_featured on public.products (is_active, is_featured);

-- 3. ORDERS
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  delivery_address text not null,
  delivery_state text not null,
  notes text,
  subtotal numeric(12, 2) not null check (subtotal >= 0),
  total numeric(12, 2) not null check (total >= 0),
  status text not null default 'pending_payment'
    check (status in ('pending_payment', 'payment_confirmed', 'processing', 'shipped', 'delivered', 'cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_orders_order_number on public.orders (order_number);
create index if not exists idx_orders_status on public.orders (status);
create index if not exists idx_orders_created_at on public.orders (created_at desc);

-- 4. ORDER ITEMS
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  product_id uuid references public.products (id) on delete set null,
  product_name text not null,
  product_image text,
  selected_size text,
  selected_color text,
  unit_price numeric(12, 2) not null check (unit_price >= 0),
  quantity integer not null check (quantity > 0),
  line_total numeric(12, 2) not null check (line_total >= 0)
);

create index if not exists idx_order_items_order_id on public.order_items (order_id);

-- 5. STORE SETTINGS (Single Row — Full CMS & Bank Settings)
create table if not exists public.store_settings (
  id integer primary key default 1 check (id = 1),
  store_name text not null default 'Holla Collections',
  tagline text not null default 'Quality Products | Affordable Prices | Global Trends',
  announcement_text text not null default 'Direct from China to Nigeria • Quality Products • Affordable Prices • Global Trends',
  hero_badge text not null default 'Direct from China to Nigeria • We Source. You Enjoy.',
  hero_title text not null default 'Your One-Stop Shop for Everyday Essentials & More.',
  hero_subtitle text not null default 'Discover quality fashion, footwear, luxury-inspired bags, jewellery, beauty essentials, home appliances, and smart gadgets — curated at unbeatable prices with fast, reliable delivery nationwide.',
  hero_cta_text text not null default 'Shop Now',
  hero_card_eyebrow text not null default 'China Importation',
  hero_card_title text not null default 'Shop Smart, Shop Holla',
  footer_about text not null default 'Your one-stop shop for everyday essentials and more. Quality products sourced directly from China to Nigeria at affordable prices.',
  bank_name text not null default '',
  account_name text not null default '',
  account_number text not null default '',
  whatsapp_number text not null default '07068932999',
  secondary_phone text not null default '08073472674',
  contact_email text not null default '',
  store_address text not null default '',
  instagram_handle text not null default 'holla_collections',
  tiktok_handle text not null default 'holla_collections',
  facebook_url text not null default '',
  twitter_handle text not null default '',
  hero_media jsonb not null default '{
    "background": { "url": "/images/hero-bg.jpg", "public_id": "" },
    "highlights": [
      { "title": "Fashion, Bags & Sneakers", "tag": "Trending Styles", "href": "/shop?category=womens-fashion", "url": "/images/highlight-fashion.jpg", "public_id": "" },
      { "title": "Beauty & Jewellery", "tag": "Luxury Picks", "href": "/shop?category=beauty-and-personal-care", "url": "/images/highlight-beauty.jpg", "public_id": "" },
      { "title": "Gadgets & Appliances", "tag": "Smart Living", "href": "/shop?category=gadgets-and-electronics", "url": "/images/highlight-gadgets.jpg", "public_id": "" }
    ]
  }'::jsonb,
  updated_at timestamptz not null default now()
);

-- Safe upgrade for databases created before hero_media existed
alter table public.store_settings
  add column if not exists hero_media jsonb not null default '{
    "background": { "url": "/images/hero-bg.jpg", "public_id": "" },
    "highlights": [
      { "title": "Fashion, Bags & Sneakers", "tag": "Trending Styles", "href": "/shop?category=womens-fashion", "url": "/images/highlight-fashion.jpg", "public_id": "" },
      { "title": "Beauty & Jewellery", "tag": "Luxury Picks", "href": "/shop?category=beauty-and-personal-care", "url": "/images/highlight-beauty.jpg", "public_id": "" },
      { "title": "Gadgets & Appliances", "tag": "Smart Living", "href": "/shop?category=gadgets-and-electronics", "url": "/images/highlight-gadgets.jpg", "public_id": "" }
    ]
  }'::jsonb;

insert into public.store_settings (id, store_name, whatsapp_number, secondary_phone, instagram_handle, tiktok_handle)
values (1, 'Holla Collections', '07068932999', '08073472674', 'holla_collections', 'holla_collections')
on conflict (id) do nothing;

-- 6. UPDATED_AT TRIGGER
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_products_updated_at on public.products;
create trigger trg_products_updated_at
before update on public.products
for each row execute function public.set_updated_at();

drop trigger if exists trg_orders_updated_at on public.orders;
create trigger trg_orders_updated_at
before update on public.orders
for each row execute function public.set_updated_at();

drop trigger if exists trg_store_settings_updated_at on public.store_settings;
create trigger trg_store_settings_updated_at
before update on public.store_settings
for each row execute function public.set_updated_at();

-- 7. ROW LEVEL SECURITY (RLS)
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.store_settings enable row level security;

drop policy if exists "Public can read categories" on public.categories;
create policy "Public can read categories" on public.categories
  for select using (true);

drop policy if exists "Authenticated can manage categories" on public.categories;
create policy "Authenticated can manage categories" on public.categories
  for all to authenticated using (true) with check (true);

drop policy if exists "Public can read active products" on public.products;
create policy "Public can read active products" on public.products
  for select using (is_active = true);

drop policy if exists "Authenticated can manage products" on public.products;
create policy "Authenticated can manage products" on public.products
  for all to authenticated using (true) with check (true);

drop policy if exists "Public can create orders" on public.orders;
create policy "Public can create orders" on public.orders
  for insert with check (true);

drop policy if exists "Public can read orders" on public.orders;
create policy "Public can read orders" on public.orders
  for select using (true);

drop policy if exists "Authenticated can manage orders" on public.orders;
create policy "Authenticated can manage orders" on public.orders
  for all to authenticated using (true) with check (true);

drop policy if exists "Public can create order items" on public.order_items;
create policy "Public can create order items" on public.order_items
  for insert with check (true);

drop policy if exists "Public can read order items" on public.order_items;
create policy "Public can read order items" on public.order_items
  for select using (true);

drop policy if exists "Authenticated can manage order items" on public.order_items;
create policy "Authenticated can manage order items" on public.order_items
  for all to authenticated using (true) with check (true);

drop policy if exists "Public can read store settings" on public.store_settings;
create policy "Public can read store settings" on public.store_settings
  for select using (true);

drop policy if exists "Authenticated can manage store settings" on public.store_settings;
create policy "Authenticated can manage store settings" on public.store_settings
  for all to authenticated using (true) with check (true);

-- 8. INITIAL 20 STORE CATEGORIES (Safe to re-run; skips existing slugs)
insert into public.categories (name, slug, description, display_order)
values
  ('Women''s Fashion', 'womens-fashion', 'Stylish dresses, tops, two-piece sets, and everyday wear for women.', 1),
  ('Men''s Fashion', 'mens-fashion', 'Quality polos, jackets, shirts, trousers, and smart-casual outfits for men.', 2),
  ('Kids'' Clothing', 'kids-clothing', 'Comfortable, adorable outfits and everyday essentials for kids.', 3),
  ('Shoes & Footwear', 'shoes', 'Trendy sneakers, loafers, heels, slides, and everyday footwear.', 4),
  ('Bags & Accessories', 'bags-and-accessories', 'Handbags, totes, backpacks, wallets, sunglasses, and statement accessories.', 5),
  ('Jewellery & Watches', 'jewellery', 'Necklaces, bracelets, earrings, rings, and luxury-inspired timepieces.', 6),
  ('Beauty & Personal Care', 'beauty-and-personal-care', 'Skincare, cosmetics, grooming kits, and self-care essentials.', 7),
  ('Home Appliances', 'home-appliances', 'Blenders, air fryers, irons, and smart everyday home appliances.', 8),
  ('Gadgets & Electronics', 'gadgets-and-electronics', 'Smartwatches, wireless earbuds, power banks, and everyday tech.', 9),
  ('Kitchen Utensils & More', 'kitchen-utensils-and-more', 'Cookware, storage sets, flasks, and practical kitchen tools.', 10),
  ('Perfumes & Fragrances', 'perfumes-and-fragrances', 'Long-lasting perfumes, body mists, oud, and signature scents.', 11),
  ('Hair & Wigs', 'hair-and-wigs', 'Wigs, extensions, hair tools, and hair care essentials.', 12),
  ('Lingerie & Sleepwear', 'lingerie-and-sleepwear', 'Comfortable loungewear, pyjamas, and intimate essentials.', 13),
  ('Activewear & Sportswear', 'activewear-and-sportswear', 'Gym sets, jerseys, tracksuits, and fitness accessories.', 14),
  ('Home Decor & Bedding', 'home-decor-and-bedding', 'Bedsheets, duvets, organizers, lamps, and modern home accents.', 15),
  ('Baby & Maternity', 'baby-and-maternity', 'Diaper bags, baby gear, feeding essentials, and maternity wear.', 16),
  ('Phone & Tech Accessories', 'phone-accessories', 'Phone cases, fast chargers, ring lights, stands, and cables.', 17),
  ('Travel & Luggage', 'travel-and-luggage', 'Suitcases, duffel bags, travel organizers, and neck pillows.', 18),
  ('Stationery & Office', 'stationery-and-office', 'Notebooks, desk organizers, office tools, and school supplies.', 19),
  ('Gift Sets & Combos', 'gift-sets-and-combos', 'Curated gift boxes, value bundles, and special occasion sets.', 20)
on conflict (slug) do nothing;
