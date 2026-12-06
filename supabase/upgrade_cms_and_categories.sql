-- =============================================================================
-- Holla Collections — Upgrade CMS Fields & Populate All Categories
-- Safe to run on an existing database (uses IF NOT EXISTS and ON CONFLICT)
-- =============================================================================

-- 1. Add editable Hero, Footer, Contact & Social CMS columns to store_settings
alter table public.store_settings
  add column if not exists announcement_text text not null default 'Direct from China to Nigeria • Quality Products • Affordable Prices • Global Trends',
  add column if not exists hero_badge text not null default 'Direct from China to Nigeria • We Source. You Enjoy.',
  add column if not exists hero_title text not null default 'Your One-Stop Shop for Everyday Essentials & More.',
  add column if not exists hero_subtitle text not null default 'Discover quality fashion, footwear, luxury-inspired bags, jewellery, beauty essentials, home appliances, and smart gadgets — curated at unbeatable prices with fast, reliable delivery nationwide.',
  add column if not exists hero_cta_text text not null default 'Shop Now',
  add column if not exists hero_card_eyebrow text not null default 'China Importation',
  add column if not exists hero_card_title text not null default 'Shop Smart, Shop Holla',
  add column if not exists footer_about text not null default 'Your one-stop shop for everyday essentials and more. Quality products sourced directly from China to Nigeria at affordable prices.',
  add column if not exists contact_email text not null default '',
  add column if not exists store_address text not null default '',
  add column if not exists facebook_url text not null default '',
  add column if not exists twitter_handle text not null default '';

-- 2. Populate comprehensive e-commerce categories (all 10 flyer departments + popular retail categories)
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
