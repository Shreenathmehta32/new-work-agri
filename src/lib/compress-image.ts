/**
 * Client-side photo shrink before sending to a Next.js server action.
 *
 * Phone photos are commonly 2-4 MB, and base64 inflates them by ~33%, which
 * blows past server-action body limits even though the UI accepted the file.
 * Resizing to 1280px on the longest side at JPEG 0.8 typically lands at a
 * few hundred KB — plenty for crop disease identification.
 */
const MAX_DIMENSION = 1280;
const JPEG_QUALITY = 0.8;

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("Could not read the image file."));
    reader.readAsDataURL(file);
  });
}

async function loadBitmap(file: File): Promise<ImageBitmap | HTMLImageElement> {
  if (typeof createImageBitmap === "function") {
    try {
      // Respect EXIF orientation so phone photos are not sideways.
      return await createImageBitmap(file, { imageOrientation: "from-image" });
    } catch {
      // fall through to <img> decoding
    }
  }
  const url = URL.createObjectURL(file);
  try {
    return await new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Could not decode the image."));
      img.src = url;
    });
  } finally {
    // Safe after decode in modern browsers; canvas draw happens right after.
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

/**
 * Returns a compressed JPEG data URI for the given image file.
 * If anything goes wrong, falls back to the original data URI when it is
 * small enough to send safely, otherwise throws so the UI can say so honestly.
 */
export async function compressImageToDataUrl(file: File): Promise<string> {
  try {
    const bitmap = await loadBitmap(file);
    const width = "naturalWidth" in bitmap ? bitmap.naturalWidth : bitmap.width;
    const height = "naturalHeight" in bitmap ? bitmap.naturalHeight : bitmap.height;
    if (!width || !height) throw new Error("Image has no dimensions.");

    const scale = Math.min(1, MAX_DIMENSION / Math.max(width, height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas is not available.");
    // White backdrop so transparent PNG/WEBP does not turn black as JPEG.
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    if ("close" in bitmap) bitmap.close();

    const dataUrl = canvas.toDataURL("image/jpeg", JPEG_QUALITY);
    if (!dataUrl.startsWith("data:image/jpeg")) throw new Error("Compression failed.");
    return dataUrl;
  } catch {
    // Original is only safe to send if base64 stays well under body limits.
    if (file.size <= 700 * 1024) return readAsDataUrl(file);
    throw new Error("This photo could not be compressed for upload. Please try a smaller photo.");
  }
}
