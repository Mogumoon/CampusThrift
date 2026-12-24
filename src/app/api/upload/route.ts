import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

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

  const uploadDir = path.join(
    /*turbopackIgnore: true*/ process.cwd(),
    process.env.UPLOAD_DIR ?? "public/uploads",
  );
  const publicDir = path.join(process.cwd(), "public");
  await mkdir(uploadDir, { recursive: true });

  const urls: string[] = [];

  for (const file of files) {
    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "Ukuran tiap gambar maksimal 5MB." },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const detected = detectImageType(buffer);
    if (!detected || detected.mime !== file.type) {
      return NextResponse.json(
        { error: "Isi file bukan gambar JPG, PNG, atau WEBP yang valid." },
        { status: 400 },
      );
    }

    const fileName = `${Date.now()}-${randomUUID()}.${detected.extension}`;
    await writeFile(path.join(uploadDir, fileName), buffer);

    const relativeDir = path
      .relative(publicDir, uploadDir)
      .split(path.sep)
      .filter(Boolean)
      .join("/");
    urls.push(`/${relativeDir}/${fileName}`);
  }

  return NextResponse.json({ urls });
}
