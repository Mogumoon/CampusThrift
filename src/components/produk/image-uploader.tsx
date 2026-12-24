"use client";

import { useRef, useState } from "react";
import { ImagePlus, LoaderCircle, Star, Trash2 } from "lucide-react";

const MAX_EDGE = 1280;

// Perkecil di browser sebelum upload: katalog tidak perlu mengunduh file 5MB untuk thumbnail.
async function shrink(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size <= 400_000) return file;

    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const context = canvas.getContext("2d");
    if (!context) return file;
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", 0.82),
    );
    return blob ?? file;
  } catch {
    return file;
  }
}

export function ImageUploader({
  initialImages = [],
  error,
}: {
  initialImages?: string[];
  error?: string;
}) {
  const [images, setImages] = useState<string[]>(initialImages);
  const [uploading, setUploading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFiles(fileList: FileList | null) {
    if (!fileList?.length) return;
    setLocalError(null);

    const files = Array.from(fileList);
    if (images.length + files.length > 5) {
      setLocalError("Maksimal 5 foto per produk.");
      return;
    }

    setUploading(true);
    try {
      const payload = new FormData();
      for (const file of files) {
        const body = await shrink(file);
        payload.append("files", body, "foto.webp");
      }

      const response = await fetch("/api/upload", { method: "POST", body: payload });
      const data = await response.json();
      if (!response.ok) {
        setLocalError(data.error ?? "Gagal mengunggah gambar.");
        return;
      }
      setImages((prev) => [...prev, ...data.urls].slice(0, 5));
    } catch {
      setLocalError("Terjadi kesalahan saat mengunggah gambar.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div>
      <input type="hidden" name="images" value={JSON.stringify(images)} />
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
        {images.map((url, index) => (
          <div
            key={url}
            className="group relative aspect-square overflow-hidden rounded-xl border border-line bg-paper-deep"
          >
            {/* Foto hasil unggahan pengguna, ukuran sudah dibatasi di server */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt={`Foto produk ${index + 1}`} className="size-full object-cover" />
            {index === 0 ? (
              <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-1 rounded bg-ink px-1.5 py-0.5 text-[9px] font-medium text-white">
                <Star className="size-2.5" /> Utama
              </span>
            ) : null}
            <button
              type="button"
              onClick={() => setImages((prev) => prev.filter((item) => item !== url))}
              aria-label="Hapus foto"
              className="absolute right-1.5 top-1.5 flex size-7 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition group-hover:opacity-100"
            >
              <Trash2 className="size-3.5" />
            </button>
          </div>
        ))}

        {images.length < 5 ? (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="flex aspect-square flex-col items-center justify-center gap-1.5 rounded-lg border-2 border-dashed border-line bg-surface text-muted-strong transition hover:border-brand/40 hover:text-brand disabled:opacity-60"
          >
            {uploading ? (
              <>
                <LoaderCircle className="size-5 animate-spin" />
                <span className="text-[10px] font-medium">Mengunggah</span>
              </>
            ) : (
              <>
                <ImagePlus className="size-5" />
                <span className="text-[10px] font-medium">Tambah foto</span>
              </>
            )}
          </button>
        ) : null}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        hidden
        onChange={(event) => handleFiles(event.target.files)}
      />

      <p className="mt-2 text-xs text-muted-strong">
        JPG, PNG, atau WEBP. Maksimal 5 foto, masing-masing 5MB. Foto pertama jadi
        sampul.
      </p>
      <div className="mt-3 flex items-center gap-3 rounded-xl border border-line bg-[var(--color-cream)] p-2.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/contoh-foto-barang.jpg"
          alt="Contoh foto produk: headphone utuh di atas latar polos"
          className="size-14 shrink-0 rounded-lg object-cover"
        />
        <p className="text-[11px] leading-relaxed text-muted-strong">
          Contoh foto yang jelas: barang utuh, latar polos, cahaya cukup.
        </p>
      </div>
      {localError ? <p className="mt-1 text-xs text-rose-600">{localError}</p> : null}
      {error ? <p className="mt-1 text-xs text-rose-600">{error}</p> : null}
    </div>
  );
}
