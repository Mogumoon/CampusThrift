import Link from "next/link";
import { Recycle, SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-paper px-4 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-[var(--color-brand-soft)] text-brand">
        <SearchX className="size-5" />
      </span>
      <h1 className="font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-ink">
        Halaman atau barang tidak ditemukan
      </h1>
      <p className="max-w-md text-sm text-muted-strong">
        Barang mungkin sudah dihapus, disembunyikan penjual, atau tautannya salah.
        Coba jelajahi katalog untuk mencari pengganti.
      </p>
      <div className="flex gap-2">
        <Link href="/" className="btn-primary">
          <Recycle className="size-4" /> Ke katalog
        </Link>
        <Link href="/dashboard" className="btn-secondary">
          Dashboard
        </Link>
      </div>
    </div>
  );
}
