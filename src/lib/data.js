import { createServerSupabaseClient } from "@/lib/supabase/server";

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
  updated_at: new Date().toISOString(),
};

export async function getStoreSettings() {
  const supabase = await createServerSupabaseClient();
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
  };
}

export async function getCategories() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("name", { ascending: true });

  if (error || !data) return [];
  return data;
}

export async function getProducts(options = {}) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  let query = supabase
    .from("products")
    .select("*, category:categories(id, name, slug)");

  if (!options.includeInactive) {
    query = query.eq("is_active", true);
  }

  if (options.featuredOnly) {
    query = query.eq("is_featured", true);
  }

  if (options.inStockOnly) {
    query = query.gt("stock", 0);
  }

  if (options.search && options.search.trim()) {
    const term = options.search.trim();
    query = query.or(`name.ilike.%${term}%,description.ilike.%${term}%`);
  }

  if (options.categorySlug) {
    const { data: cat } = await supabase
      .from("categories")
      .select("id")
      .eq("slug", options.categorySlug)
      .maybeSingle();

    if (!cat) return [];
    query = query.eq("category_id", cat.id);
  }

  switch (options.sort) {
    case "price_asc":
      query = query.order("price", { ascending: true });
      break;
    case "price_desc":
      query = query.order("price", { ascending: false });
      break;
    default:
      query = query.order("created_at", { ascending: false });
      break;
  }

  if (options.limit) {
    query = query.limit(options.limit);
  }

  const { data, error } = await query;
  if (error || !data) return [];
  return data;
}

export async function getProductBySlug(slug) {
  const supabase = await createServerSupabaseClient();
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
