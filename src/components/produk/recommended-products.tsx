import Link from "next/link";

import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/produk/product-card";

export async function RecommendedProducts({ userId }: { userId: string }) {
  const products = await prisma.product.findMany({
    where: { isActive: true, status: "AVAILABLE", sellerId: { not: userId } },
    orderBy: { createdAt: "desc" },
    take: 3,
    include: {
      images: { orderBy: { sortOrder: "asc" }, take: 1 },
      category: { select: { name: true } },
      campus: { select: { name: true } },
      seller: { select: { name: true } },
    },
  });

  if (products.length === 0) return null;

  return (
    <section className="mt-8" aria-labelledby="rekomendasi-barang">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="eyebrow">Rekomendasi</p>
          <h2
            id="rekomendasi-barang"
            className="mt-1 font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight text-ink"
          >
            Barang tersedia untukmu
          </h2>
        </div>
        <Link href="/" className="text-sm font-semibold text-brand hover:text-brand-dark">
          Lihat semua
        </Link>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} isLoggedIn />
        ))}
      </div>
    </section>
  );
}
