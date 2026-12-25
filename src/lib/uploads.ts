import "server-only";

import { unlink } from "node:fs/promises";
import path from "node:path";
import { del } from "@vercel/blob";

import { prisma } from "./prisma";

const UPLOAD_PREFIX = "/uploads/";

function isBlobUrl(url: string) {
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === "https:" &&
      parsed.hostname.endsWith(".public.blob.vercel-storage.com")
    );
  } catch {
    return false;
  }
}

// Seed images live in /seed and external URLs are not ours to delete.
export async function deleteUploadIfOrphan(url: string) {
  const localUpload = url.startsWith(UPLOAD_PREFIX);
  const blobUpload = isBlobUrl(url);
  if (!localUpload && !blobUpload) return;

  const stillUsed = await prisma.productImage.count({ where: { url } });
  if (stillUsed > 0) return;

  if (blobUpload) {
    await del(url).catch(() => undefined);
    return;
  }
  await unlink(path.join(process.cwd(), "public", url)).catch(() => undefined);
}
