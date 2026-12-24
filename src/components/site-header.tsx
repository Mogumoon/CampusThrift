import Link from "next/link";
import { Bell, Handshake, Heart, Plus, Search } from "lucide-react";

import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ProfileMenu } from "@/components/profile-menu";

const navLinks = [
  { href: "/tawaran", label: "Tawaran", icon: Handshake },
  { href: "/wishlist", label: "Wishlist", icon: Heart },
];

export async function SiteHeader() {
  const user = await getCurrentUser();
  const unread = user
    ? await prisma.notification.count({
        where: { userId: user.id, isRead: false },
      })
    : 0;

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-2 gap-y-2 px-3 py-2.5 sm:h-14 sm:flex-nowrap sm:gap-5 sm:px-6 sm:py-0">
        <Link
          href="/"
          aria-label="Campus Thrift"
          className="flex shrink-0 items-center leading-none"
        >
          <span className="font-[family-name:var(--font-display)] text-[16px] font-semibold tracking-[-0.02em] text-brand sm:text-[19px]">
            Campus Thrift
          </span>
        </Link>

        <form
          action="/"
          role="search"
          className="relative order-last w-full sm:order-none sm:ml-2 sm:w-auto sm:min-w-0 sm:flex-1 sm:max-w-[420px]"
        >
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-strong" />
          <input
            type="search"
            name="q"
            placeholder="Cari buku, alat praktikum, gadget…"
            aria-label="Cari barang"
            className="h-10 w-full rounded-xl border border-transparent bg-[var(--color-cream)/0.8] pl-10 pr-4 text-sm text-ink outline-none transition placeholder:text-muted-strong focus:border-brand/30 focus:bg-surface focus:ring-2 focus:ring-brand/20"
          />
        </form>

        <nav className="ml-auto flex items-center gap-0.5 sm:gap-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                className="hidden items-center rounded-full p-2 text-muted-strong transition hover:bg-[var(--color-cream)] hover:text-brand sm:flex sm:gap-1.5 sm:px-2.5 sm:py-2 sm:text-sm sm:font-medium"
              >
                <Icon className="size-[18px]" />
                <span className="hidden lg:inline">{link.label}</span>
              </Link>
            );
          })}

          {user ? (
            <>
              <Link
                href="/notifikasi"
                aria-label="Notifikasi"
                className="relative hidden items-center rounded-full p-2 text-muted-strong transition hover:bg-[var(--color-cream)] hover:text-brand sm:flex sm:gap-1.5 sm:px-2.5 sm:py-2 sm:text-sm sm:font-medium"
              >
                <Bell className="size-[18px]" />
                <span className="hidden lg:inline">Notifikasi</span>
                {unread > 0 ? (
                  <span className="absolute right-1 top-1 grid min-w-4 place-items-center rounded-full bg-brand px-1 text-[9px] font-semibold leading-4 text-white lg:static lg:ml-0.5">
                    {unread > 9 ? "9+" : unread}
                  </span>
                ) : null}
              </Link>

              <Link
                href="/produk/baru"
                className="ml-1 hidden items-center gap-1.5 rounded-full bg-brand px-3.5 py-2 text-sm font-semibold text-white transition hover:bg-brand-dark active:scale-[0.98] sm:flex"
              >
                <Plus className="size-4" />
                <span className="hidden xl:inline">Jual barang</span>
              </Link>

              <ProfileMenu
                name={user.name}
                email={user.email}
                campusName={user.campusName}
                isAdmin={user.role === "ADMIN"}
              />
            </>
          ) : (
            <div className="ml-1 flex items-center gap-1">
              <Link
                href="/login"
                className="inline-flex min-h-11 items-center rounded-full px-2 text-[13px] font-medium text-ink transition hover:bg-[var(--color-cream)] hover:text-brand sm:min-h-0 sm:px-3 sm:py-2 sm:text-sm"
              >
                Masuk
              </Link>
              <Link
                href="/register"
                className="inline-flex min-h-11 items-center rounded-full bg-brand px-3 text-[13px] font-semibold text-white transition hover:bg-brand-dark active:scale-[0.98] sm:min-h-0 sm:px-4 sm:py-2 sm:text-sm"
              >
                Daftar
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
