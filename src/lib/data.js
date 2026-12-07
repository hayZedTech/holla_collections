import { unstable_cache } from "next/cache";
import {
  createPublicSupabaseClient,
  createServerSupabaseClient,
} from "@/lib/supabase/server";

export const DEFAULT_HERO_MEDIA = {
  background: {
    url: "/images/hero-bg.jpg",
    public_id: "",
  },
  highlights: [
    {
      title: "Fashion, Bags & Sneakers",
      tag: "Trending Styles",
      href: "/shop?category=womens-fashion",
      url: "/images/highlight-fashion.jpg",
      public_id: "",
    },
    {
      title: "Beauty & Jewellery",
      tag: "Luxury Picks",
      href: "/shop?category=beauty-and-personal-care",
      url: "/images/highlight-beauty.jpg",
      public_id: "",
    },
    {
      title: "Gadgets & Appliances",
      tag: "Smart Living",
      href: "/shop?category=gadgets-and-electronics",
      url: "/images/highlight-gadgets.jpg",
      public_id: "",
    },
  ],
};

export function normalizeHeroMedia(raw) {
  const bgUrl = raw?.background?.url?.trim() || DEFAULT_HERO_MEDIA.background.url;
  const bgPublicId = raw?.background?.public_id || "";
  const rawHighlights = Array.isArray(raw?.highlights) ? raw.highlights : [];

  const highlights = DEFAULT_HERO_MEDIA.highlights.map((fallback, idx) => {
    const item = rawHighlights[idx] || {};
    return {
      title: item.title?.trim() || fallback.title,
      tag: item.tag?.trim() || fallback.tag,
      href: item.href?.trim() || fallback.href,
      url: item.url?.trim() || fallback.url,
      public_id: item.public_id || "",
    };
  });

  return {
    background: { url: bgUrl, public_id: bgPublicId },
    highlights,
  };
}

export const DEFAULT_STORE_SETTINGS = {
  id: 1,
  store_name: "Holla Collections",
  tagline: "Quality Products | Affordable Prices | Global Trends",
  announcement_text:
    "Direct from China to Nigeria • Quality Products • Affordable Prices • Global Trends",
  hero_badge: "Direct from China to Nigeria • We Source. You Enjoy.",
  hero_title: "Your One-Stop Shop for Everyday Essentials & More.",
  hero_subtitle:
    "Discover quality fashion, footwear, luxury-inspired bags, jewellery, beauty essentials, home appliances, and smart gadgets — curated at unbeatable prices with fast, reliable delivery nationwide.",
  hero_cta_text: "Shop Now",
  hero_card_eyebrow: "China Importation",
  hero_card_title: "Shop Smart, Shop Holla",
  footer_about:
    "Your one-stop shop for everyday essentials and more. Quality products sourced directly from China to Nigeria at affordable prices.",
  bank_name: "",
  account_name: "",
  account_number: "",
  whatsapp_number: "07068932999",
  secondary_phone: "08073472674",
  contact_email: "",
  store_address: "",
  instagram_handle: "holla_collections",
  tiktok_handle: "holla_collections",
  facebook_url: "",
  twitter_handle: "",
  hero_media: DEFAULT_HERO_MEDIA,
  updated_at: new Date().toISOString(),
};

const fetchCachedStoreSettings = unstable_cache(
  async () => {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return DEFAULT_STORE_SETTINGS;

    const { data, error } = await supabase
      .from("store_settings")
      .select("*")
      .eq("id", 1)
      .maybeSingle();

    if (error || !data) return DEFAULT_STORE_SETTINGS;
    return {
      ...DEFAULT_STORE_SETTINGS,
      ...data,
      hero_media: normalizeHeroMedia(data.hero_media),
    };
  },
  ["store-settings-v1"],
  { revalidate: 60, tags: ["settings"] }
);

export async function getStoreSettings() {
  return fetchCachedStoreSettings();
}

const fetchCachedCategories = unstable_cache(
  async () => {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return [];

    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .order("name", { ascending: true });

    if (error || !data) return [];
    return data;
  },
  ["store-categories-v1"],
  { revalidate: 60, tags: ["categories"] }
);

export async function getCategories() {
  return fetchCachedCategories();
}

const fetchCachedActiveProducts = unstable_cache(
  async () => {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return [];

    const { data, error } = await supabase
      .from("products")
      .select("*, category:categories(id, name, slug)")
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (error || !data) return [];
    return data;
  },
  ["store-active-products-v1"],
  { revalidate: 60, tags: ["products"] }
);

export async function getProducts(options = {}) {
  // Admin view needs live uncached records including drafts
  if (options.includeInactive) {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return [];

    const { data, error } = await supabase
      .from("products")
      .select("*, category:categories(id, name, slug)")
      .order("created_at", { ascending: false });

    if (error || !data) return [];
    return data;
  }

  // Public storefront uses fast cached active catalog + instant in-memory filtering
  let list = await fetchCachedActiveProducts();

  if (options.featuredOnly) {
    list = list.filter((p) => p.is_featured);
  }

  if (options.inStockOnly) {
    list = list.filter((p) => p.stock > 0);
  }

  if (options.categorySlug) {
    list = list.filter((p) => p.category?.slug === options.categorySlug);
  }

  if (options.search && options.search.trim()) {
    const term = options.search.trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        (p.description && p.description.toLowerCase().includes(term))
    );
  }

  if (options.sort === "price_asc") {
    list = [...list].sort((a, b) => Number(a.price) - Number(b.price));
  } else if (options.sort === "price_desc") {
    list = [...list].sort((a, b) => Number(b.price) - Number(a.price));
  }

  if (options.limit) {
    list = list.slice(0, options.limit);
  }

  return list;
}

export async function getProductBySlug(slug) {
  const activeProducts = await fetchCachedActiveProducts();
  const cachedMatch = activeProducts.find((p) => p.slug === slug);
  if (cachedMatch) return cachedMatch;

  const supabase = createPublicSupabaseClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("products")
    .select("*, category:categories(id, name, slug)")
    .eq("slug", slug)
    .eq("is_active", true)
    .maybeSingle();

  if (error || !data) return null;
  return data;
}

export async function getOrderByNumber(orderNumber) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  const { data, error } = await supabase
    .from("orders")
    .select("*, items:order_items(*)")
    .eq("order_number", orderNumber)
    .maybeSingle();

  if (error || !data) return null;
  return data;
}

export async function getOrders() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("orders")
    .select("*, items:order_items(*)")
    .order("created_at", { ascending: false });

  if (error || !data) return [];
  return data;
}
