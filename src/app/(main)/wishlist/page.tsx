import type { Metadata } from "next";
import { Heart } from "lucide-react";

import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/produk/product-card";
import { RecommendedProducts } from "@/components/produk/recommended-products";
import { RemoveWishlistButton } from "@/components/produk/remove-wishlist-button";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "Wishlist" };

export default async function WishlistPage() {
  const user = await requireUser();

  const wishlists = await prisma.wishlist.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      product: {
        include: {
          images: { orderBy: { sortOrder: "asc" }, take: 1 },
          category: { select: { name: true } },
          campus: { select: { name: true } },
          seller: { select: { name: true } },
        },
      },
    },
  });

  const available = wishlists.filter((item) => item.product.status === "AVAILABLE").length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div>
        <p className="eyebrow">Simpanan</p>
        <h1 className="mt-1 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-ink">
          Wishlist kamu
        </h1>
        <p className="mt-1 text-sm text-muted-strong">
          {wishlists.length} barang disimpan · {available} masih tersedia
        </p>
      </div>

      <div className="mt-7">
        {wishlists.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
            {wishlists.map((item) => (
              <div key={item.id} className="relative">
                <RemoveWishlistButton productId={item.productId} />
                <ProductCard product={item.product} showWishlist={false} />
              </div>
            ))}
          </div>
        ) : (
          <>
            <EmptyState
              icon={<Heart className="size-6" />}
              title="Wishlist masih kosong"
              description="Tekan ikon hati pada barang yang kamu minati. Barang yang habis terjual tetap tersimpan di sini."
              action={{ href: "/", label: "Jelajahi barang" }}
            />
            <RecommendedProducts userId={user.id} />
          </>
        )}
      </div>
    </div>
  );
}
