"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { ProductStatus } from "@prisma/client";

import { getCurrentUser, requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { productSchema, profileSchema } from "@/lib/validations";
import type { ActionState } from "@/lib/action-state";
import { notifyMany } from "@/lib/notify";
import { deleteUploadIfOrphan } from "@/lib/uploads";

function fieldErrors(error: { flatten: () => { fieldErrors: Record<string, string[]> } }) {
  return error.flatten().fieldErrors;
}

function parseImages(value: FormDataEntryValue | null): string[] {
  if (typeof value !== "string" || !value) return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

function revalidateProductPaths(productId?: string) {
  revalidatePath("/");
  revalidatePath("/dashboard");
  revalidatePath("/wishlist");
  if (productId) revalidatePath(`/produk/${productId}`);
}

export async function createProductAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();

  const parsed = productSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    price: formData.get("price"),
    categoryId: formData.get("categoryId"),
    campusId: formData.get("campusId"),
    condition: formData.get("condition"),
    images: parseImages(formData.get("images")),
  });

  if (!parsed.success) {
    return { status: "error", errors: fieldErrors(parsed.error) };
  }

  const data = parsed.data;
  const [category, campus] = await Promise.all([
    prisma.category.findUnique({ where: { id: data.categoryId } }),
    prisma.campus.findUnique({ where: { id: data.campusId } }),
  ]);

  if (!category) return { status: "error", message: "Kategori tidak valid." };
  if (!campus) return { status: "error", message: "Kampus tidak valid." };

  const product = await prisma.product.create({
    data: {
      sellerId: user.id,
      title: data.title,
      description: data.description,
      price: data.price,
      categoryId: data.categoryId,
      campusId: data.campusId,
      condition: data.condition,
      images: {
        create: data.images.map((url, index) => ({ url, sortOrder: index })),
      },
    },
  });

  revalidateProductPaths(product.id);
  redirect(`/produk/${product.id}`);
}

export async function updateProductAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const productId = String(formData.get("productId") ?? "");

  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: { images: { select: { url: true } } },
  });
  if (!product) return { status: "error", message: "Produk tidak ditemukan." };
  if (product.sellerId !== user.id && user.role !== "ADMIN") {
    return { status: "error", message: "Kamu bukan pemilik produk ini." };
  }

  const parsed = productSchema.safeParse({
    title: formData.get("title"),
    description: formData.get("description"),
    price: formData.get("price"),
    categoryId: formData.get("categoryId"),
    campusId: formData.get("campusId"),
    condition: formData.get("condition"),
    images: parseImages(formData.get("images")),
  });

  if (!parsed.success) {
    return { status: "error", errors: fieldErrors(parsed.error) };
  }

  const data = parsed.data;

  await prisma.$transaction([
    prisma.product.update({
      where: { id: productId },
      data: {
        title: data.title,
        description: data.description,
        price: data.price,
        categoryId: data.categoryId,
        campusId: data.campusId,
        condition: data.condition,
      },
    }),
    prisma.productImage.deleteMany({ where: { productId } }),
    prisma.productImage.createMany({
      data: data.images.map((url, index) => ({
        productId,
        url,
        sortOrder: index,
      })),
    }),
  ]);

  const removed = product.images
    .map((image) => image.url)
    .filter((url) => !data.images.includes(url));
  await Promise.all(removed.map(deleteUploadIfOrphan));

  revalidateProductPaths(productId);
  redirect(`/produk/${productId}`);
}

export async function updateProductStatusAction(formData: FormData) {
  const user = await requireUser();
  const productId = String(formData.get("productId") ?? "");
  const nextStatus = String(formData.get("status") ?? "") as ProductStatus;

  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: {
      offers: {
        where: { status: "ACCEPTED" },
        include: { buyer: { select: { id: true } } },
      },
    },
  });

  if (!product) redirect("/dashboard?error=Produk+tidak+ditemukan");
  if (product.sellerId !== user.id && user.role !== "ADMIN") {
    redirect("/dashboard?error=Kamu+bukan+pemilik+produk+ini");
  }

  const allowed: Record<ProductStatus, ProductStatus[]> = {
    AVAILABLE: ["SOLD"],
    BOOKED: ["SOLD", "AVAILABLE"],
    SOLD: ["AVAILABLE"],
  };

  if (!allowed[product.status].includes(nextStatus)) {
    redirect(`/dashboard?error=Perubahan+status+tidak+diizinkan`);
  }

  await prisma.$transaction(async (tx) => {
    if (nextStatus === "AVAILABLE") {
      await tx.offer.updateMany({
        where: { productId, status: "ACCEPTED" },
        data: { status: "CANCELLED" },
      });
    }

    await tx.product.update({
      where: { id: productId },
      data: {
        status: nextStatus,
        soldAt: nextStatus === "SOLD" ? new Date() : null,
      },
    });
  });

  if (nextStatus === "AVAILABLE") {
    await notifyMany(
      product.offers.map((offer) => offer.buyerId),
      {
        type: "SYSTEM",
        title: "Kesepakatan dibatalkan penjual",
        body: `Kesepakatan untuk "${product.title}" dibatalkan. Barang kembali tersedia.`,
        link: `/produk/${productId}`,
      },
    );
  }

  if (nextStatus === "SOLD" && product.status !== "SOLD") {
    await notifyMany(
      product.offers.map((offer) => offer.buyerId),
      {
        type: "PRODUCT_SOLD",
        title: "Barang sudah terjual",
        body: `"${product.title}" telah ditandai terjual oleh penjual.`,
        link: `/produk/${productId}`,
      },
    );
  }

  revalidateProductPaths(productId);
  revalidatePath("/tawaran");
  redirect("/dashboard?saved=Status+produk+diperbarui");
}

export async function archiveProductAction(formData: FormData) {
  const user = await requireUser();
  const productId = String(formData.get("productId") ?? "");
  const restore = formData.get("restore") === "1";

  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) redirect("/dashboard?error=Produk+tidak+ditemukan");
  if (product.sellerId !== user.id && user.role !== "ADMIN") {
    redirect("/dashboard?error=Kamu+bukan+pemilik+produk+ini");
  }

  if (!restore && product.status === "BOOKED") {
    redirect(
      "/dashboard?error=Barang+sedang+dibooking.+Batalkan+booking+atau+tandai+terjual+dulu",
    );
  }

  await prisma.product.update({
    where: { id: productId },
    data: { isActive: !restore },
  });

  revalidateProductPaths(productId);
  redirect(
    `/dashboard?${restore ? "saved=Produk+diaktifkan+kembali" : "saved=Produk+disembunyikan"}`,
  );
}

export async function toggleWishlistAction(
  productId: string,
): Promise<{ active?: boolean; error?: string }> {
  const user = await getCurrentUser();
  if (!user) return { error: "Silakan masuk untuk menyimpan wishlist." };

  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { id: true },
  });
  if (!product) return { error: "Produk tidak ditemukan." };

  const existing = await prisma.wishlist.findUnique({
    where: { userId_productId: { userId: user.id, productId } },
  });

  if (existing) {
    await prisma.wishlist.deleteMany({ where: { userId: user.id, productId } });
  } else {
    await prisma.wishlist.upsert({
      where: { userId_productId: { userId: user.id, productId } },
      update: {},
      create: { userId: user.id, productId },
    });
  }

  revalidatePath("/wishlist");
  revalidatePath("/");
  revalidatePath(`/produk/${productId}`);
  return { active: !existing };
}

export async function updateProfileAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();

  const parsed = profileSchema.safeParse({
    name: formData.get("name"),
    whatsapp: formData.get("whatsapp") ?? "",
    campusId: formData.get("campusId"),
    fakultas: formData.get("fakultas"),
    prodi: formData.get("prodi"),
  });

  if (!parsed.success) {
    return { status: "error", errors: fieldErrors(parsed.error) };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: {
      name: parsed.data.name,
      whatsapp: parsed.data.whatsapp || null,
      campusId: parsed.data.campusId,
      fakultas: parsed.data.fakultas,
      prodi: parsed.data.prodi,
    },
  });

  revalidatePath("/akun");
  revalidatePath("/", "layout");
  return { status: "success", message: "Profil berhasil diperbarui." };
}
