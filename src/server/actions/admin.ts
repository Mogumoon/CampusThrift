"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { ActionState } from "@/lib/action-state";
import { deleteUploadIfOrphan } from "@/lib/uploads";

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/&/g, "dan")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 50);
}

const categorySchema = z.object({
  name: z.string().trim().min(3, "Nama kategori minimal 3 karakter").max(40),
});

export async function createCategoryAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();

  const parsed = categorySchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) {
    return {
      status: "error",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

  const slug = slugify(parsed.data.name);
  if (!slug) return { status: "error", message: "Nama kategori tidak valid." };

  const existing = await prisma.category.findFirst({
    where: { OR: [{ name: parsed.data.name }, { slug }] },
  });
  if (existing) return { status: "error", message: "Kategori sudah ada." };

  await prisma.category.create({
    data: { name: parsed.data.name, slug, icon: "Package" },
  });

  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath("/produk/baru");
  return { status: "success", message: "Kategori berhasil ditambahkan." };
}

export async function deleteCategoryAction(formData: FormData) {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");

  const count = await prisma.product.count({ where: { categoryId: id } });
  if (count > 0) {
    redirect("/admin?tab=kategori&error=Kategori+masih+dipakai+produk");
  }

  await prisma.category.delete({ where: { id } });
  revalidatePath("/admin");
  revalidatePath("/");
  redirect("/admin?tab=kategori&saved=Kategori+dihapus");
}

export async function toggleUserRoleAction(formData: FormData) {
  const admin = await requireAdmin();
  const userId = String(formData.get("userId") ?? "");

  if (userId === admin.id) {
    redirect("/admin?tab=pengguna&error=Tidak+bisa+mengubah+role+sendiri");
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) redirect("/admin?tab=pengguna&error=Pengguna+tidak+ditemukan");

  await prisma.user.update({
    where: { id: userId },
    data: { role: user.role === "ADMIN" ? "STUDENT" : "ADMIN" },
  });

  revalidatePath("/admin");
  redirect("/admin?tab=pengguna&saved=Role+pengguna+diperbarui");
}

export async function adminToggleProductAction(formData: FormData) {
  await requireAdmin();
  const productId = String(formData.get("productId") ?? "");

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) redirect("/admin?tab=produk&error=Produk+tidak+ditemukan");

  await prisma.product.update({
    where: { id: productId },
    data: { isActive: !product.isActive },
  });

  revalidatePath("/admin");
  revalidatePath("/");
  revalidatePath(`/produk/${productId}`);
  redirect(
    `/admin?tab=produk&saved=${product.isActive ? "Produk+disembunyikan" : "Produk+diaktifkan"}`,
  );
}

export async function adminDeleteProductAction(formData: FormData) {
  await requireAdmin();
  const productId = String(formData.get("productId") ?? "");

  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: { images: { select: { url: true } } },
  });
  if (!product) redirect("/admin?tab=produk&error=Produk+tidak+ditemukan");

  try {
    await prisma.product.delete({ where: { id: productId } });
  } catch {
    redirect("/admin?tab=produk&error=Gagal+menghapus+produk");
  }

  await Promise.all(product.images.map((image) => deleteUploadIfOrphan(image.url)));

  revalidatePath("/admin");
  revalidatePath("/");
  redirect("/admin?tab=produk&saved=Produk+dihapus+permanen");
}

export async function adminDeleteUserAction(formData: FormData) {
  const admin = await requireAdmin();
  const userId = String(formData.get("userId") ?? "");

  if (userId === admin.id) {
    redirect("/admin?tab=pengguna&error=Tidak+bisa+menghapus+akun+sendiri");
  }

  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { products: { select: { images: { select: { url: true } } } } },
  });
  if (!user) redirect("/admin?tab=pengguna&error=Pengguna+tidak+ditemukan");

  try {
    await prisma.user.delete({ where: { id: userId } });
  } catch {
    redirect("/admin?tab=pengguna&error=Gagal+menghapus+pengguna");
  }

  await Promise.all(
    user.products.flatMap((product) =>
      product.images.map((image) => deleteUploadIfOrphan(image.url)),
    ),
  );

  revalidatePath("/admin");
  revalidatePath("/");
  redirect("/admin?tab=pengguna&saved=Akun+dihapus+permanen");
}

export async function adminResolveReportAction(formData: FormData) {
  await requireAdmin();
  const reportId = String(formData.get("reportId") ?? "");

  await prisma.productReport.updateMany({
    where: { id: reportId, resolvedAt: null },
    data: { resolvedAt: new Date() },
  });

  revalidatePath("/admin");
  redirect("/admin?tab=laporan&saved=Laporan+ditandai+selesai");
}
