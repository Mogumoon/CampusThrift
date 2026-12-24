import "server-only";

import { unlink } from "node:fs/promises";
import path from "node:path";

import { prisma } from "./prisma";

const UPLOAD_PREFIX = "/uploads/";

// Seed images live in /seed and external URLs are not ours to delete.
export async function deleteUploadIfOrphan(url: string) {
  if (!url.startsWith(UPLOAD_PREFIX)) return;
  const stillUsed = await prisma.productImage.count({ where: { url } });
  if (stillUsed > 0) return;
  await unlink(path.join(process.cwd(), "public", url)).catch(() => undefined);
}
