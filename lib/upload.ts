import "server-only";

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const MAX_COVER_BYTES = 5 * 1024 * 1024;
const ALLOWED = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/gif", "gif"],
]);

export async function saveJournalCoverUpload(file: File): Promise<{ url: string } | { error: string } | null> {
  if (!file || file.size === 0) return null;
  if (file.size > MAX_COVER_BYTES) {
    return { error: "Cover image must be 5 MB or smaller." as const };
  }
  const ext = ALLOWED.get(file.type);
  if (!ext) {
    return { error: "Cover image must be a JPG, PNG, WEBP, or GIF file." as const };
  }
  const dir = path.join(process.cwd(), "public", "uploads", "journal-covers");
  await mkdir(dir, { recursive: true });
  const name = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${ext}`;
  const bytes = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(dir, name), bytes);
  return { url: `/uploads/journal-covers/${name}` as const };
}
