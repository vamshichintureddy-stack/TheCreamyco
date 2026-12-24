import "server-only";
import crypto from "crypto";
import { Media } from "./models";
import { HttpError } from "./http";

const starts = (b: Buffer, ...bytes: number[]) => bytes.every((x, i) => b[i] === x);
/** Works out the type from the file's own bytes, never from its name. SVG and HTML are not accepted. */
function sniff(b: Buffer): { type: string; ext: string } | null {
  if (starts(b, 0xff, 0xd8, 0xff)) return { type: "image/jpeg", ext: "jpg" };
  if (starts(b, 0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return { type: "image/png", ext: "png" };
  if (b.subarray(0, 4).toString("latin1") === "RIFF" && b.subarray(8, 12).toString("latin1") === "WEBP") return { type: "image/webp", ext: "webp" };
  if (b.subarray(0, 5).toString("latin1") === "%PDF-") return { type: "application/pdf", ext: "pdf" };
  return null;
}

export const MAX_UPLOAD = 4 * 1024 * 1024; // the hosting platform refuses bigger requests

export async function saveMedia(file: unknown, o: { folder: string; by?: string; pdf?: boolean }) {
  if (!(file instanceof File) || !file.size) throw new HttpError(400, "Choose a file first.");
  if (file.size > MAX_UPLOAD) throw new HttpError(413, "This file is too large. The limit is 4 MB.");
  const data = Buffer.from(await file.arrayBuffer());
  const kind = sniff(data);
  if (!kind || (kind.type === "application/pdf" && !o.pdf)) throw new HttpError(415, o.pdf ? "Use a JPG, PNG, WebP or PDF file." : "Use a JPG, PNG or WebP photo.");
  const key = `${crypto.randomBytes(16).toString("hex")}.${kind.ext}`;
  await Media.create({ key, type: kind.type, size: data.length, name: file.name.slice(0, 120), folder: o.folder, by: o.by, data });
  return `/media/${key}`;
}
