import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { del, put } from "@vercel/blob";

import { getCurrentUser } from "@/lib/auth";
import { detectImageType } from "@/lib/image-signature";

const MAX_FILE_SIZE = 5 * 1024 * 1024;
const MAX_FILES = 5;

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Silakan masuk terlebih dahulu." }, { status: 401 });
  }

  const formData = await request.formData();
  const files = formData.getAll("files").filter((item): item is File => item instanceof File);

  if (files.length === 0) {
    return NextResponse.json({ error: "Tidak ada file yang diunggah." }, { status: 400 });
  }
  if (files.length > MAX_FILES) {
    return NextResponse.json(
      { error: `Maksimal ${MAX_FILES} foto sekali unggah.` },
      { status: 400 },
    );
  }

  // Vercel: filesystem read-only, jadi simpan di Vercel Blob saat token tersedia.
  // Di lokal (tanpa token) tetap simpan ke public/uploads.
  const useBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN);
  const uploadDir = path.join(
    /*turbopackIgnore: true*/ process.cwd(),
    process.env.UPLOAD_DIR ?? "public/uploads",
  );
  const publicDir = path.join(process.cwd(), "public");

  const urls: string[] = [];

  try {
    if (!useBlob) await mkdir(uploadDir, { recursive: true });

    for (const file of files) {
      if (file.size > MAX_FILE_SIZE) {
        throw new Error("size");
      }

      const buffer = Buffer.from(await file.arrayBuffer());
      const detected = detectImageType(buffer);
      if (!detected || detected.mime !== file.type) {
        throw new Error("type");
      }

      const fileName = `${Date.now()}-${randomUUID()}.${detected.extension}`;

      if (useBlob) {
        const blob = await put(`products/${fileName}`, buffer, {
          access: "public",
          contentType: detected.mime,
          // upload memakai nama unik sendiri; suffix tambahan dari Vercel tidak perlu
          addRandomSuffix: false,
        });
        urls.push(blob.url);
      } else {
        await writeFile(path.join(uploadDir, fileName), buffer);
        const relativeDir = path
          .relative(publicDir, uploadDir)
          .split(path.sep)
          .filter(Boolean)
          .join("/");
        urls.push(`/${relativeDir}/${fileName}`);
      }
    }
  } catch (error) {
    if (useBlob && urls.length > 0) {
      await Promise.allSettled(urls.map((url) => del(url)));
    }
    if (error instanceof Error && error.message === "size") {
      return NextResponse.json(
        { error: "Ukuran tiap gambar maksimal 5MB." },
        { status: 400 },
      );
    }
    if (error instanceof Error && error.message === "type") {
      return NextResponse.json(
        { error: "Isi file bukan gambar JPG, PNG, atau WEBP yang valid." },
        { status: 400 },
      );
    }
    return NextResponse.json(
      { error: "Gagal menyimpan gambar. Coba lagi." },
      { status: 500 },
    );
  }

  return NextResponse.json({ urls });
}
