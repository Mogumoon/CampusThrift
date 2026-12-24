"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { reportSchema } from "@/lib/validations";
import type { ActionState } from "@/lib/action-state";

export async function reportProductAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();

  const parsed = reportSchema.safeParse({
    productId: formData.get("productId"),
    reason: formData.get("reason"),
    note: formData.get("note") ?? "",
  });

  if (!parsed.success) {
    return { status: "error", errors: parsed.error.flatten().fieldErrors };
  }

  const product = await prisma.product.findUnique({
    where: { id: parsed.data.productId },
    select: { sellerId: true },
  });
  if (!product) return { status: "error", message: "Produk tidak ditemukan." };
  if (product.sellerId === user.id) {
    return { status: "error", message: "Kamu tidak bisa melaporkan barang sendiri." };
  }

  const existing = await prisma.productReport.findUnique({
    where: {
      productId_reporterId: { productId: parsed.data.productId, reporterId: user.id },
    },
  });
  if (existing) return { status: "error", message: "Kamu sudah melaporkan barang ini." };

  await prisma.productReport.create({
    data: {
      productId: parsed.data.productId,
      reporterId: user.id,
      reason: parsed.data.reason,
      note: parsed.data.note || null,
    },
  });

  revalidatePath("/admin");
  return { status: "success", message: "Laporan terkirim. Admin akan meninjau barang ini." };
}

export async function blockUserAction(formData: FormData) {
  const user = await requireUser();
  const targetId = String(formData.get("userId") ?? "");

  if (!targetId || targetId === user.id) {
    redirect("/akun?error=Tidak+bisa+memblokir+diri+sendiri");
  }

  const target = await prisma.user.findUnique({
    where: { id: targetId },
    select: { name: true },
  });
  if (!target) redirect("/akun?error=Pengguna+tidak+ditemukan");

  await prisma.userBlock.upsert({
    where: { blockerId_blockedId: { blockerId: user.id, blockedId: targetId } },
    update: {},
    create: { blockerId: user.id, blockedId: targetId },
  });

  revalidatePath("/");
  revalidatePath("/akun");
  redirect(`/akun?blokir=${encodeURIComponent(target.name)}`);
}

export async function unblockUserAction(formData: FormData) {
  const user = await requireUser();
  const blockId = String(formData.get("blockId") ?? "");

  await prisma.userBlock.deleteMany({ where: { id: blockId, blockerId: user.id } });

  revalidatePath("/");
  revalidatePath("/akun");
  redirect("/akun?saved=Blokir+dibuka");
}
