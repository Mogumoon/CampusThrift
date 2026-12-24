"use client";

import Link from "next/link";
import { RotateCcw, TriangleAlert } from "lucide-react";

export default function MainError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-3 px-4 text-center">
      <span className="grid size-12 place-items-center rounded-full bg-danger-soft text-danger">
        <TriangleAlert className="size-5" />
      </span>
      <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-ink">
        Halaman gagal dimuat
      </h1>
      <p className="text-sm text-muted-strong">
        Ada gangguan saat mengambil data. Coba muat ulang. Kalau tetap gagal,
        kembali ke katalog.
      </p>
      <div className="mt-2 flex flex-wrap items-center justify-center gap-2">
        <button type="button" onClick={reset} className="btn-primary">
          <RotateCcw className="size-4" />
          Coba lagi
        </button>
        <Link href="/" className="btn-secondary">
          Kembali ke katalog
        </Link>
      </div>
      {error.digest ? (
        <p className="mt-2 text-[11px] text-muted-strong">
          Kode kesalahan: {error.digest}
        </p>
      ) : null}
    </div>
  );
}
