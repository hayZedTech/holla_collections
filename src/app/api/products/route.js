import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import {
  createServerSupabaseClient,
  requireAdminUser,
} from "@/lib/supabase/server";
import { slugify } from "@/lib/utils";

export async function GET(request) {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ products: [] });
  }

  const { searchParams } = new URL(request.url);
  const includeInactive = searchParams.get("includeInactive") === "true";

  let query = supabase
    .from("products")
    .select("*, category:categories(id, name, slug)")
    .order("created_at", { ascending: false });

  if (!includeInactive) {
    query = query.eq("is_active", true);
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ products: data ?? [] });
}

export async function POST(request) {
  const { user, error: authError } = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error: authError }, { status: 401 });
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const price = Number(body.price);
    const compareAtPrice =
      body.compare_at_price !== undefined &&
      body.compare_at_price !== null &&
      body.compare_at_price !== ""
        ? Number(body.compare_at_price)
        : null;
    const stock = Number(body.stock ?? 0);

    if (!name) {
      return NextResponse.json(
        { error: "Product name is required." },
        { status: 400 }
      );
    }

    if (Number.isNaN(price) || price < 0) {
      return NextResponse.json(
        { error: "Valid product price is required." },
        { status: 400 }
      );
    }

    const baseSlug = slugify(body.slug || name) || `product-${Date.now()}`;
    const { data: existingSlug } = await supabase
      .from("products")
      .select("id")
      .eq("slug", baseSlug)
      .maybeSingle();

    const finalSlug = existingSlug
      ? `${baseSlug}-${Math.floor(1000 + Math.random() * 9000)}`
      : baseSlug;

    const sizes = Array.isArray(body.sizes)
      ? body.sizes.map((s) => String(s).trim()).filter(Boolean)
      : [];

    const colors = Array.isArray(body.colors)
      ? body.colors.map((c) => String(c).trim()).filter(Boolean)
      : [];

    const images = Array.isArray(body.images) ? body.images : [];

    const { data, error } = await supabase
      .from("products")
      .insert({
        name,
        slug: finalSlug,
        description: body.description ? String(body.description).trim() : null,
        price,
        compare_at_price: compareAtPrice,
        stock: Number.isNaN(stock) || stock < 0 ? 0 : Math.floor(stock),
        category_id: body.category_id || null,
        images,
        sizes,
        colors,
        is_featured: Boolean(body.is_featured),
        is_active: body.is_active !== undefined ? Boolean(body.is_active) : true,
      })
      .select("*, category:categories(id, name, slug)")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    revalidateTag("products", { expire: 0 });
    return NextResponse.json({ product: data }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to create product.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
