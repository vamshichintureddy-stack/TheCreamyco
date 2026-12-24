"use client";
/**
 * Makes a photo small enough to upload quickly: at most 2000 px on its long side. This also removes
 * hidden details such as the place the photo was taken. PNG and WebP keep their see-through areas.
 */
export async function shrinkImage(file: File, max = 2000): Promise<File> {
  if (!/^image\//.test(file.type) || file.type === "image/svg+xml") return file;
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => null);
  if (!bmp) throw new Error("This photo can't be read. Save it as JPG or PNG and try again.");
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k);
  c.height = Math.round(bmp.height * k);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  const alpha = file.type !== "image/jpeg";
  const blob = await new Promise<Blob | null>((r) => c.toBlob(r, alpha ? "image/webp" : "image/jpeg", 0.86));
  if (!blob) throw new Error("This photo can't be read. Save it as JPG or PNG and try again.");
  const ext = blob.type === "image/webp" ? "webp" : blob.type === "image/png" ? "png" : "jpg";
  return new File([blob], file.name.replace(/\.\w+$/, "") + "." + ext, { type: blob.type });
}
