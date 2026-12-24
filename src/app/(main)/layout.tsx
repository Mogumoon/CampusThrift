import Link from "next/link";

import { getCurrentUser } from "@/lib/auth";
import { SiteHeader } from "@/components/site-header";
import { MobileNav } from "@/components/mobile-nav";

export default async function MainLayout({ children }: LayoutProps<"/">) {
  const user = await getCurrentUser();

  return (
    <div className="flex min-h-dvh flex-col bg-paper">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[100] focus:rounded-full focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Lewati ke konten utama
      </a>
      <SiteHeader />

      <main id="main" tabIndex={-1} className="flex-1 pb-24 outline-none md:pb-0">
        {children}
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-4 pb-28 pt-5 text-[11px] text-muted-strong sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-5">
          <p>
            © {new Date().getFullYear()} Campus Thrift · Marketplace mahasiswa
            Universitas Gunadarma
          </p>
          <nav className="flex flex-wrap gap-x-4 gap-y-1">
            <Link href="/" className="hover:text-brand">
              Semua barang
            </Link>
            <Link href="/produk/baru" className="hover:text-brand">
              Jual barang
            </Link>
            <Link href="/wishlist" className="hover:text-brand">
              Wishlist
            </Link>
            <Link href="/tawaran" className="hover:text-brand">
              Negosiasi
            </Link>
            <Link href="/dashboard" className="hover:text-brand">
              Dashboard
            </Link>
          </nav>
        </div>
      </footer>

      {user ? <MobileNav isAdmin={user.role === "ADMIN"} /> : null}
    </div>
  );
}
