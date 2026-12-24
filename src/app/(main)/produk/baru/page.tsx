import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ProductForm } from "@/components/produk/product-form";

export const metadata: Metadata = { title: "Jual Barang" };

export default async function NewProductPage() {
  await requireUser();

  const [categories, campuses] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.campus.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
  ]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <p className="eyebrow">Pasang barang</p>
      <h1 className="mt-2 font-[family-name:var(--font-display)] text-[30px] font-semibold leading-tight tracking-tight text-ink">
        Jual barang bekasmu
      </h1>
      <p className="mt-2 max-w-xl text-sm text-muted-strong">
        Isi data barang dengan jujur. Foto jelas dan deskripsi lengkap membuat barang
        lebih cepat diambil mahasiswa lain.
      </p>

      <div className="mt-7">
        <ProductForm categories={categories} campuses={campuses} />
      </div>
    </div>
  );
}
