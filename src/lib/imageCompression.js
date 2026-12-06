export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB (safe under Vercel's 4.5 MB serverless limit)
const MAX_DIMENSION = 1600;

function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(objectUrl);
      reject(err);
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(canvas, mimeType, quality) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), mimeType, quality);
  });
}

/**
 * Automatically compresses and resizes large photos in the browser before uploading
 * so even 8–12 MB smartphone photos stay well under Vercel's 4.5 MB limit.
 */
export async function compressImageForUpload(file) {
  if (!file || !file.type.startsWith("image/")) {
    throw new Error("Only image files are supported.");
  }

  // Skip animated GIFs or SVGs — just verify size
  if (file.type === "image/gif" || file.type === "image/svg+xml") {
    if (file.size > MAX_UPLOAD_BYTES) {
      throw new Error("Image is larger than 4 MB. Please pick a smaller file.");
    }
    return file;
  }

  // If already crisp and small (<= 1.2 MB), upload directly with no extra work
  if (file.size <= 1.2 * 1024 * 1024) {
    return file;
  }

  try {
    const img = await loadImageFromFile(file);
    let { width, height } = img;

    if (width > MAX_DIMENSION || height > MAX_DIMENSION) {
      const ratio = Math.min(MAX_DIMENSION / width, MAX_DIMENSION / height);
      width = Math.round(width * ratio);
      height = Math.round(height * ratio);
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;

    ctx.drawImage(img, 0, 0, width, height);

    const outputType = file.type === "image/png" ? "image/webp" : "image/jpeg";
    const ext = outputType === "image/webp" ? ".webp" : ".jpg";
    const baseName = file.name.replace(/\.[^.]+$/, "");

    let quality = 0.85;
    let blob = await canvasToBlob(canvas, outputType, quality);

    while (blob && blob.size > MAX_UPLOAD_BYTES && quality > 0.45) {
      quality -= 0.12;
      blob = await canvasToBlob(canvas, outputType, quality);
    }

    if (!blob) {
      if (file.size > MAX_UPLOAD_BYTES) {
        throw new Error("Image exceeds the 4 MB upload limit.");
      }
      return file;
    }

    if (blob.size > MAX_UPLOAD_BYTES) {
      throw new Error(
        "Image is still larger than 4 MB after compression. Please use a smaller photo."
      );
    }

    // Only replace if compressed version is actually smaller
    if (blob.size < file.size) {
      return new File([blob], `${baseName}${ext}`, {
        type: outputType,
        lastModified: Date.now(),
      });
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      throw new Error("Image exceeds the 4 MB upload limit.");
    }

    return file;
  } catch (err) {
    if (err instanceof Error && err.message.includes("4 MB")) {
      throw err;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      throw new Error("Image exceeds the 4 MB upload limit.");
    }
    return file;
  }
}
