import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import {
  createServerSupabaseClient,
  requireAdminUser,
} from "@/lib/supabase/server";
import { deleteImageFromCloudinary } from "@/lib/cloudinary";
import { slugify } from "@/lib/utils";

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
          { error: "Category name cannot be empty." },
          { status: 400 }
        );
      }
      updateData.name = name;
      if (!body.slug) {
        updateData.slug = slugify(name);
      }
    }

    if (body.slug !== undefined && String(body.slug).trim()) {
      updateData.slug = slugify(String(body.slug));
    }

    if (body.description !== undefined) {
      updateData.description = body.description
        ? String(body.description).trim()
        : null;
    }

    if (body.image_url !== undefined) {
      updateData.image_url = body.image_url || null;
    }

    if (body.image_public_id !== undefined) {
      updateData.image_public_id = body.image_public_id || null;
    }

    if (body.display_order !== undefined) {
      updateData.display_order = Number(body.display_order) || 0;
    }

    const { data, error } = await supabase
      .from("categories")
      .update(updateData)
      .eq("id", id)
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    revalidateTag("categories", { expire: 0 });
    revalidateTag("products", { expire: 0 });
    return NextResponse.json({ category: data });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update category.";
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
    .from("categories")
    .select("image_public_id")
    .eq("id", id)
    .maybeSingle();

  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  if (existing?.image_public_id) {
    await deleteImageFromCloudinary(existing.image_public_id);
  }

  revalidateTag("categories", { expire: 0 });
  revalidateTag("products", { expire: 0 });
  return NextResponse.json({ deleted: true });
}
