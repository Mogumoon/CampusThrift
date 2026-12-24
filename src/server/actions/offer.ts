"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { offerSchema } from "@/lib/validations";
import type { ActionState } from "@/lib/action-state";
import { notify } from "@/lib/notify";
import { getOfferChain, expireStaleOffers, offerExpiresAt } from "@/lib/offers";
import { formatRupiah, safeInternalPath } from "@/lib/utils";

function fieldErrors(error: { flatten: () => { fieldErrors: Record<string, string[]> } }) {
  return error.flatten().fieldErrors;
}

function backTo(path: string, message: string): never {
  const separator = path.includes("?") ? "&" : "?";
  redirect(`${path}${separator}error=${encodeURIComponent(message)}`);
}

async function isBlockedBetween(a: string, b: string) {
  const block = await prisma.userBlock.findFirst({
    where: {
      OR: [
        { blockerId: a, blockedId: b },
        { blockerId: b, blockedId: a },
      ],
    },
    select: { id: true },
  });
  return Boolean(block);
}

export async function createOfferAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();

  const parsed = offerSchema.safeParse({
    productId: formData.get("productId"),
    amount: formData.get("amount"),
    message: formData.get("message") ?? "",
  });

  if (!parsed.success) {
    return { status: "error", errors: fieldErrors(parsed.error) };
  }

  const product = await prisma.product.findUnique({
    where: { id: parsed.data.productId },
    include: { seller: { select: { id: true, name: true } } },
  });

  if (!product || !product.isActive) {
    return { status: "error", message: "Produk tidak ditemukan." };
  }
  if (product.sellerId === user.id) {
    return { status: "error", message: "Kamu tidak bisa menawar barang sendiri." };
  }
  if (await isBlockedBetween(user.id, product.sellerId)) {
    return { status: "error", message: "Kamu tidak bisa menawar barang ini." };
  }
  if (product.status !== "AVAILABLE") {
    return { status: "error", message: "Barang ini sedang tidak tersedia untuk ditawar." };
  }

  await expireStaleOffers(product.id);

  const openOffer = await prisma.offer.findFirst({
    where: {
      productId: product.id,
      buyerId: user.id,
      status: { in: ["PENDING", "COUNTERED"] },
    },
  });

  if (openOffer) {
    return {
      status: "error",
      message: "Masih ada negosiasi berjalan untuk barang ini. Cek halaman Tawaran.",
    };
  }

  const offer = await prisma.offer.create({
    data: {
      productId: product.id,
      buyerId: user.id,
      proposedById: user.id,
      amount: parsed.data.amount,
      message: parsed.data.message || null,
      expiresAt: offerExpiresAt(),
    },
  });

  await notify({
    userId: product.sellerId,
    type: "OFFER_RECEIVED",
    title: `Tawaran baru untuk "${product.title}"`,
    body: `${user.name} menawar ${formatRupiah(parsed.data.amount)}.`,
    link: `/tawaran/${offer.id}`,
  });

  revalidatePath("/tawaran");
  revalidatePath(`/produk/${product.id}`);
  redirect(`/tawaran/${offer.id}`);
}

export async function acceptOfferAction(formData: FormData) {
  const user = await requireUser();
  const offerId = String(formData.get("offerId") ?? "");
  const redirectTo = safeInternalPath(formData.get("redirectTo"), `/tawaran/${offerId}`);

  const thread = await getOfferChain(offerId);
  if (!thread) backTo(redirectTo, "Tawaran tidak ditemukan.");

  const offer = thread.latest;
  if (offer.status === "EXPIRED") backTo(redirectTo, "Tawaran sudah kedaluwarsa.");
  if (offer.status !== "PENDING") backTo(redirectTo, "Tawaran ini sudah tidak aktif.");
  if (offer.proposedById === user.id) {
    backTo(redirectTo, "Tunggu pihak lain yang merespons tawaran ini.");
  }
  if (offer.buyerId !== user.id && offer.product.sellerId !== user.id) {
    backTo(redirectTo, "Kamu tidak terlibat dalam tawaran ini.");
  }
  if (offer.product.status !== "AVAILABLE") {
    backTo(redirectTo, "Barang sudah tidak tersedia.");
  }

  const otherPending = await prisma.offer.findMany({
    where: {
      productId: offer.productId,
      status: "PENDING",
      id: { not: offer.id },
    },
    select: { id: true, buyerId: true, proposedById: true },
  });

  try {
    await prisma.$transaction(async (tx) => {
      // Klaim stok secara atomik supaya dua penerimaan bersamaan tidak sama-sama berhasil.
      const claimed = await tx.product.updateMany({
        where: { id: offer.productId, status: "AVAILABLE" },
        data: { status: "BOOKED" },
      });
      if (claimed.count !== 1) throw new Error("STOCK_UNAVAILABLE");

      await tx.offer.update({ where: { id: offer.id }, data: { status: "ACCEPTED" } });
      await tx.offer.updateMany({
        where: {
          productId: offer.productId,
          status: "PENDING",
          id: { not: offer.id },
        },
        data: { status: "REJECTED" },
      });
    });
  } catch (error) {
    if (error instanceof Error && error.message === "STOCK_UNAVAILABLE") {
      backTo(redirectTo, "Barang sudah tidak tersedia.");
    }
    throw error;
  }

  const otherPartyId =
    user.id === offer.buyerId ? offer.product.sellerId : offer.buyerId;

  await notify({
    userId: otherPartyId,
    type: "OFFER_ACCEPTED",
    title: "Tawaran diterima!",
    body: `Kesepakatan ${formatRupiah(offer.amount)} untuk "${offer.product.title}" sudah tercapai. Barang berstatus Booked.`,
    link: `/tawaran/${offer.id}`,
  });

  for (const pending of otherPending) {
    await notify({
      userId: pending.buyerId,
      type: "OFFER_REJECTED",
      title: "Barang sudah dibooking pihak lain",
      body: `"${offer.product.title}" sudah ada yang cocok. Coba cek barang lain di katalog.`,
      link: `/produk/${offer.productId}`,
    });
  }

  revalidatePath("/tawaran");
  revalidatePath("/dashboard");
  revalidatePath("/");
  revalidatePath(`/produk/${offer.productId}`);
  redirect(`${redirectTo}?saved=Tawaran+diterima.+Barang+masuk+status+Booked`);
}

export async function rejectOfferAction(formData: FormData) {
  const user = await requireUser();
  const offerId = String(formData.get("offerId") ?? "");
  const redirectTo = safeInternalPath(formData.get("redirectTo"), `/tawaran/${offerId}`);

  const thread = await getOfferChain(offerId);
  if (!thread) backTo(redirectTo, "Tawaran tidak ditemukan.");

  const offer = thread.latest;
  if (offer.status === "EXPIRED") backTo(redirectTo, "Tawaran sudah kedaluwarsa.");
  if (offer.status !== "PENDING") backTo(redirectTo, "Tawaran ini sudah tidak aktif.");
  if (offer.proposedById === user.id) {
    backTo(redirectTo, "Kamu tidak bisa menolak tawaranmu sendiri.");
  }
  if (offer.buyerId !== user.id && offer.product.sellerId !== user.id) {
    backTo(redirectTo, "Kamu tidak terlibat dalam tawaran ini.");
  }

  await prisma.offer.update({
    where: { id: offer.id },
    data: { status: "REJECTED" },
  });

  await notify({
    userId: offer.proposedById,
    type: "OFFER_REJECTED",
    title: "Tawaran ditolak",
    body: `Tawaran ${formatRupiah(offer.amount)} untuk "${offer.product.title}" ditolak.`,
    link: `/tawaran/${offer.id}`,
  });

  revalidatePath("/tawaran");
  revalidatePath(`/produk/${offer.productId}`);
  redirect(`${redirectTo}?saved=Tawaran+ditolak`);
}

export async function counterOfferAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const offerId = String(formData.get("offerId") ?? "");
  const amountRaw = Number(formData.get("amount"));
  const message = String(formData.get("message") ?? "").trim();

  const thread = await getOfferChain(offerId);
  if (!thread) return { status: "error", message: "Tawaran tidak ditemukan." };

  const offer = thread.latest;
  if (offer.status === "EXPIRED") {
    return { status: "error", message: "Tawaran sudah kedaluwarsa." };
  }
  if (offer.status !== "PENDING") {
    return { status: "error", message: "Tawaran ini sudah tidak aktif." };
  }
  if (offer.proposedById === user.id) {
    return {
      status: "error",
      message: "Tunggu pihak lain merespons, lalu ajukan counter-offer.",
    };
  }
  if (offer.buyerId !== user.id && offer.product.sellerId !== user.id) {
    return { status: "error", message: "Kamu tidak terlibat dalam tawaran ini." };
  }
  const counterpartId =
    user.id === offer.buyerId ? offer.product.sellerId : offer.buyerId;
  if (await isBlockedBetween(user.id, counterpartId)) {
    return { status: "error", message: "Kamu tidak bisa menawar barang ini." };
  }
  if (offer.product.status !== "AVAILABLE") {
    return { status: "error", message: "Barang sudah tidak tersedia untuk ditawar." };
  }
  if (!Number.isInteger(amountRaw) || amountRaw < 1000) {
    return {
      status: "error",
      errors: { amount: ["Nominal minimal Rp1.000"] },
    };
  }
  if (amountRaw > 1_000_000_000) {
    return { status: "error", errors: { amount: ["Nominal terlalu besar"] } };
  }
  if (message.length > 500) {
    return { status: "error", errors: { message: ["Pesan maksimal 500 karakter"] } };
  }

  const counter = await prisma.$transaction(async (tx) => {
    await tx.offer.update({
      where: { id: offer.id },
      data: { status: "COUNTERED" },
    });

    return tx.offer.create({
      data: {
        productId: offer.productId,
        buyerId: offer.buyerId,
        proposedById: user.id,
        parentOfferId: offer.id,
        amount: amountRaw,
        message: message || null,
        expiresAt: offerExpiresAt(),
      },
    });
  });

  await notify({
    userId: offer.proposedById,
    type: "OFFER_COUNTERED",
    title: "Ada tawaran balik",
    body: `${user.name} mengajukan ${formatRupiah(amountRaw)} untuk "${offer.product.title}".`,
    link: `/tawaran/${counter.id}`,
  });

  revalidatePath("/tawaran");
  revalidatePath(`/produk/${offer.productId}`);
  redirect(`/tawaran/${counter.id}?saved=Counter-offer+terkirim`);
}

export async function cancelOfferAction(formData: FormData) {
  const user = await requireUser();
  const offerId = String(formData.get("offerId") ?? "");
  const redirectTo = safeInternalPath(formData.get("redirectTo"), `/tawaran/${offerId}`);

  const thread = await getOfferChain(offerId);
  if (!thread) backTo(redirectTo, "Tawaran tidak ditemukan.");

  const offer = thread.latest;
  if (offer.status === "EXPIRED") backTo(redirectTo, "Tawaran sudah kedaluwarsa.");
  if (offer.status !== "PENDING" || offer.proposedById !== user.id) {
    backTo(redirectTo, "Hanya pengaju tawaran aktif yang bisa membatalkan.");
  }

  await prisma.offer.update({
    where: { id: offer.id },
    data: { status: "CANCELLED" },
  });

  const otherPartyId =
    user.id === offer.buyerId ? offer.product.sellerId : offer.buyerId;

  await notify({
    userId: otherPartyId,
    type: "SYSTEM",
    title: "Tawaran dibatalkan",
    body: `${user.name} membatalkan negosiasi untuk "${offer.product.title}".`,
    link: `/tawaran/${offer.id}`,
  });

  revalidatePath("/tawaran");
  redirect(`${redirectTo}?saved=Tawaran+dibatalkan`);
}
