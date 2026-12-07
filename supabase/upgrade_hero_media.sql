-- =============================================================================
-- Holla Collections — Editable Hero Images (background + 3 highlight cards)
-- Safe to run multiple times.
-- =============================================================================

alter table public.store_settings
  add column if not exists hero_media jsonb not null default '{
    "background": { "url": "/images/hero-bg.jpg", "public_id": "" },
    "highlights": [
      { "title": "Fashion, Bags & Sneakers", "tag": "Trending Styles", "href": "/shop?category=womens-fashion", "url": "/images/highlight-fashion.jpg", "public_id": "" },
      { "title": "Beauty & Jewellery", "tag": "Luxury Picks", "href": "/shop?category=beauty-and-personal-care", "url": "/images/highlight-beauty.jpg", "public_id": "" },
      { "title": "Gadgets & Appliances", "tag": "Smart Living", "href": "/shop?category=gadgets-and-electronics", "url": "/images/highlight-gadgets.jpg", "public_id": "" }
    ]
  }'::jsonb;
