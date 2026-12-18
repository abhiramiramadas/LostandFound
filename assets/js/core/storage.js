export const MAX_FILE_SIZE = 8 * 1024 * 1024;

const CLOUDINARY_CLOUD = "dp79ktf9n";
const UPLOAD_PRESET = "unsigned_preset";

// Shrink big phone photos before upload: faster on mobile data, smaller storage.
export async function compressImage(file, maxSide = 1600, quality = 0.82) {
  if (!file || file.type === "image/gif" || file.type === "image/svg+xml") return file;
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size < 1.5 * 1024 * 1024) return file;
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
    return blob && blob.size < file.size ? new File([blob], "photo.jpg", { type: "image/jpeg" }) : file;
  } catch {
    return file; // e.g. HEIC on browsers that can't decode it: upload the original
  }
}

export async function uploadImageToCloudinary(file) {
  file = await compressImage(file);
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", UPLOAD_PRESET);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD}/image/upload`,
    { method: "POST", body: formData }
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok || !data.secure_url) {
    throw new Error(data.error?.message || "Image upload failed");
  }

  return data.secure_url;
}