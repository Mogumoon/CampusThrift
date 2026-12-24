import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/produk/product-form";

export const metadata: Metadata = { title: "Edit Barang" };

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await requireUser();
  const { id } = await params;

  const [product, categories, campuses] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: { images: { orderBy: { sortOrder: "asc" } } },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.campus.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  if (!product) notFound();
  if (product.sellerId !== user.id && user.role !== "ADMIN") notFound();

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <p className="eyebrow">Perbarui barang</p>
      <h1 className="mt-2 font-[family-name:var(--font-display)] text-[30px] font-semibold leading-tight tracking-tight text-ink">
        Edit: {product.title}
      </h1>
      <p className="mt-2 max-w-xl text-sm text-muted-strong">
        Perbarui harga, kondisi, atau foto. Status stok diatur terpisah dari halaman
        barang atau dashboard.
      </p>

      <div className="mt-7">
        <ProductForm
          categories={categories}
          campuses={campuses}
          initial={{
            id: product.id,
            title: product.title,
            description: product.description,
            price: product.price,
            categoryId: product.categoryId,
            campusId: product.campusId,
            condition: product.condition,
            images: product.images.map((image) => image.url),
          }}
        />
      </div>
    </div>
  );
}
