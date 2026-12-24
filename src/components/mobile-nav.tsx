"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Heart, House, MessageSquare, Plus, ShieldCheck } from "lucide-react";

const items = [
  { href: "/", label: "Jelajah", icon: Compass, match: (p: string) => p === "/" },
  {
    href: "/wishlist",
    label: "Wishlist",
    icon: Heart,
    match: (p: string) => p.startsWith("/wishlist"),
  },
  {
    href: "/produk/baru",
    label: "Jual",
    icon: Plus,
    match: (p: string) => p.startsWith("/produk/baru"),
    featured: true,
  },
  {
    href: "/tawaran",
    label: "Tawaran",
    icon: MessageSquare,
    match: (p: string) => p.startsWith("/tawaran"),
  },
  {
    href: "/dashboard",
    label: "Toko",
    icon: House,
    match: (p: string) => p.startsWith("/dashboard"),
  },
];

export function MobileNav({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname();
  const links = isAdmin
    ? [...items, { href: "/admin", label: "Admin", icon: ShieldCheck, match: (p: string) => p.startsWith("/admin") }]
    : items;

  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
      <div className="mx-auto flex max-w-lg items-end justify-around px-1">
        {links.map((item) => {
          const active = item.match(pathname);
          const Icon = item.icon;

          if ("featured" in item && item.featured) {
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex flex-1 flex-col items-center gap-1 pb-2 text-[10px] font-semibold text-brand"
              >
                <span
                  className={`-mt-4 grid size-12 place-items-center rounded-full bg-brand text-white shadow-[0_6px_16px_-6px_var(--color-brand-dark)] ring-4 ring-paper transition active:scale-95 ${
                    active ? "bg-brand-dark" : ""
                  }`}
                >
                  <Icon className="size-5" strokeWidth={2.4} />
                </span>
                Jual
              </Link>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-1 flex-col items-center gap-1 py-2.5 text-[10px] transition ${
                active ? "font-semibold text-brand" : "text-muted-strong"
              }`}
            >
              <Icon className="size-4.5" strokeWidth={active ? 2.4 : 2} />
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
