import Link from "next/link";
import type { ReactNode } from "react";
import { Handshake, MapPin } from "lucide-react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-dvh bg-paper lg:grid-cols-[1.15fr_1fr]">
      <aside className="hidden bg-brand p-10 lg:flex lg:flex-col lg:justify-between lg:gap-10 xl:p-12">
        <Link
          href="/"
          className="self-start font-[family-name:var(--font-display)] text-lg font-semibold tracking-tight text-white"
        >
          Campus Thrift
        </Link>

        <div className="grid max-w-xl grid-cols-2 gap-3.5">
          <div className="col-span-2 rounded-3xl bg-surface p-8 text-ink">
            <p className="font-[family-name:var(--font-mono)] text-[10px] font-medium uppercase tracking-[0.18em] text-muted-strong">
              Marketplace kampus
            </p>
            <p className="mt-3 max-w-md font-[family-name:var(--font-display)] text-4xl font-semibold leading-[1.05] tracking-tight">
              Barang bekas layak pakai, harga sesama mahasiswa.
            </p>
            <p className="mt-4 max-w-sm text-sm text-muted-strong">
              Nego langsung dengan pemiliknya, lalu COD di kampus.
            </p>
          </div>

          <div className="flex flex-col justify-between gap-6 rounded-3xl bg-white/10 p-5 ring-1 ring-white/15">
            <span className="flex size-8 items-center justify-center rounded-full bg-white/15 text-white">
              <Handshake className="size-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-white">Nego langsung</p>
              <p className="mt-0.5 text-xs text-on-brand-muted">
                Ajukan harga, terima atau tolak di ruang tawaran.
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-6 rounded-3xl bg-white/10 p-5 ring-1 ring-white/15">
            <span className="flex size-8 items-center justify-center rounded-full bg-white/15 text-white">
              <MapPin className="size-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-white">COD di kampus</p>
              <p className="mt-0.5 text-xs text-on-brand-muted">
                Ambil barang di kampus pilihanmu.
              </p>
            </div>
          </div>
        </div>

        <p className="text-[11px] text-on-brand-muted">
          Proyek Pemrograman Web · {new Date().getFullYear()}
        </p>
      </aside>

      <div className="flex flex-col">
        <div className="flex items-center justify-between border-b border-line px-6 py-4 lg:hidden">
          <Link
            href="/"
            className="font-[family-name:var(--font-display)] text-[17px] font-semibold tracking-tight text-ink"
          >
            Campus Thrift
          </Link>
          <Link href="/" className="text-sm text-muted-strong hover:text-brand">
            Kembali
          </Link>
        </div>
        <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-10">
          <div className="w-full max-w-md">{children}</div>
        </div>
      </div>
    </div>
  );
}
