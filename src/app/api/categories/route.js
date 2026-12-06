import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import {
  createServerSupabaseClient,
  requireAdminUser,
} from "@/lib/supabase/server";
import {
  CATEGORY_LIBRARY,
  FLYER_DEFAULT_CATEGORIES,
  slugify,
} from "@/lib/utils";

export async function GET() {
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ categories: [] });
  }

  const { data, error } = await supabase
    .from("categories")
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ categories: data ?? [] });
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

    if (body.action === "seed_defaults" || body.action === "seed_all") {
      const source =
        body.action === "seed_all"
          ? CATEGORY_LIBRARY
          : FLYER_DEFAULT_CATEGORIES;

      const { data, error } = await supabase
        .from("categories")
        .upsert(source, { onConflict: "slug" })
        .select("*");

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
      revalidateTag("categories", { expire: 0 });
      return NextResponse.json({ categories: data ?? [] }, { status: 201 });
    }

    const name = String(body.name || "").trim();
    if (!name) {
      return NextResponse.json(
        { error: "Category name is required." },
        { status: 400 }
      );
    }

    const slug = slugify(body.slug || name);
    const { data, error } = await supabase
      .from("categories")
      .insert({
        name,
        slug,
        description: body.description ? String(body.description).trim() : null,
        image_url: body.image_url || null,
        image_public_id: body.image_public_id || null,
        display_order: Number(body.display_order ?? 0) || 0,
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    revalidateTag("categories", { expire: 0 });
    return NextResponse.json({ category: data }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to create category.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
