import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import {
  createServerSupabaseClient,
  requireAdminUser,
} from "@/lib/supabase/server";
import { deleteImageFromCloudinary } from "@/lib/cloudinary";
import { slugify } from "@/lib/utils";

export async function GET(_request, context) {
  const { id } = await context.params;
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 500 }
    );
  }

  const { data, error } = await supabase
    .from("products")
    .select("*, category:categories(id, name, slug)")
    .eq("id", id)
    .maybeSingle();

  if (error || !data) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  return NextResponse.json({ product: data });
}

export async function PATCH(request, context) {
  const { user, error: authError } = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error: authError }, { status: 401 });
  }

  const { id } = await context.params;
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const updateData = {};

    if (body.name !== undefined) {
      const name = String(body.name).trim();
      if (!name) {
        return NextResponse.json(
          { error: "Product name cannot be empty." },
          { status: 400 }
        );
      }
      updateData.name = name;
    }

    if (body.slug !== undefined && String(body.slug).trim()) {
      updateData.slug = slugify(String(body.slug));
    }

    if (body.description !== undefined) {
      updateData.description = body.description
        ? String(body.description).trim()
        : null;
    }

    if (body.price !== undefined) {
      const price = Number(body.price);
      if (Number.isNaN(price) || price < 0) {
        return NextResponse.json({ error: "Invalid price." }, { status: 400 });
      }
      updateData.price = price;
    }

    if (body.compare_at_price !== undefined) {
      updateData.compare_at_price =
        body.compare_at_price === null || body.compare_at_price === ""
          ? null
          : Number(body.compare_at_price);
    }

    if (body.stock !== undefined) {
      const stock = Number(body.stock);
      updateData.stock = Number.isNaN(stock) || stock < 0 ? 0 : Math.floor(stock);
    }

    if (body.category_id !== undefined) {
      updateData.category_id = body.category_id || null;
    }

    if (body.images !== undefined && Array.isArray(body.images)) {
      updateData.images = body.images;
    }

    if (body.sizes !== undefined && Array.isArray(body.sizes)) {
      updateData.sizes = body.sizes.map((s) => String(s).trim()).filter(Boolean);
    }

    if (body.colors !== undefined && Array.isArray(body.colors)) {
      updateData.colors = body.colors
        .map((c) => String(c).trim())
        .filter(Boolean);
    }

    if (body.is_featured !== undefined) {
      updateData.is_featured = Boolean(body.is_featured);
    }

    if (body.is_active !== undefined) {
      updateData.is_active = Boolean(body.is_active);
    }

    const { data, error } = await supabase
      .from("products")
      .update(updateData)
      .eq("id", id)
      .select("*, category:categories(id, name, slug)")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    revalidateTag("products", { expire: 0 });
    return NextResponse.json({ product: data });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update product.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(_request, context) {
  const { user, error: authError } = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error: authError }, { status: 401 });
  }

  const { id } = await context.params;
  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 500 }
    );
  }

  const { data: existing } = await supabase
    .from("products")
    .select("images")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  if (existing?.images && Array.isArray(existing.images)) {
    await Promise.all(
      existing.images
        .filter((img) => img?.public_id)
        .map((img) => deleteImageFromCloudinary(img.public_id))
    );
  }

  revalidateTag("products", { expire: 0 });
  return NextResponse.json({ deleted: true });
}
