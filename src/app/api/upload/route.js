import { NextResponse } from "next/server";
import { requireAdminUser } from "@/lib/supabase/server";
import {
  deleteImageFromCloudinary,
  uploadImageToCloudinary,
} from "@/lib/cloudinary";

const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB (safe under Vercel's 4.5 MB limit)

export async function POST(request) {
  const { user, error } = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const folder = formData.get("folder") || "holla-collections/products";

    if (!file || typeof file === "string") {
      return NextResponse.json(
        { error: "No image file provided." },
        { status: 400 }
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "Only image files are supported." },
        { status: 400 }
      );
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { error: "Image must be smaller than 4 MB." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const uploaded = await uploadImageToCloudinary(buffer, folder);

    return NextResponse.json(uploaded, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to upload image.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function DELETE(request) {
  const { user, error } = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error }, { status: 401 });
  }

  try {
    const body = await request.json();
    const publicId = body?.public_id;
    if (!publicId || typeof publicId !== "string") {
      return NextResponse.json(
        { error: "public_id is required." },
        { status: 400 }
      );
    }

    await deleteImageFromCloudinary(publicId);
    return NextResponse.json({ deleted: true });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to delete image.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
