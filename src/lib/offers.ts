import "server-only";

import type { Prisma } from "@prisma/client";
import { prisma } from "./prisma";

const offerInclude = {
  product: {
    include: {
      images: { orderBy: { sortOrder: "asc" as const }, take: 1 },
      seller: { select: { id: true, name: true, whatsapp: true } },
    },
  },
  buyer: { select: { id: true, name: true, email: true, whatsapp: true } },
  proposedBy: { select: { id: true, name: true } },
} satisfies Prisma.OfferInclude;

export type OfferWithRelations = Prisma.OfferGetPayload<{
  include: typeof offerInclude;
}>;

export const OFFER_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export function offerExpiresAt(from: Date = new Date()) {
  return new Date(from.getTime() + OFFER_TTL_MS);
}

export function isExpired(offer: { status: string; expiresAt: Date }) {
  return offer.status === "PENDING" && offer.expiresAt.getTime() <= Date.now();
}

// Penutupan lazy: dipanggil saat daftar dibuka supaya tidak butuh cron.
export async function expireStaleOffers(productId?: string) {
  await prisma.offer.updateMany({
    where: {
      status: "PENDING",
      expiresAt: { lte: new Date() },
      ...(productId ? { productId } : {}),
    },
    data: { status: "EXPIRED" },
  });
}

export async function getOfferChain(offerId: string) {
  const first = await prisma.offer.findUnique({
    where: { id: offerId },
    include: offerInclude,
  });

  if (!first) return null;

  await expireStaleOffers(first.productId);

  const chain = [first];
  let current = first;

  // Batas aman: negosiasi normal hanya beberapa putaran, 50 sudah mustahil.
  while (current.parentOfferId && chain.length < 50) {
    const parent = await prisma.offer.findUnique({
      where: { id: current.parentOfferId },
      include: offerInclude,
    });
    if (!parent) break;
    chain.unshift(parent);
    current = parent;
  }

  const root = chain[0];
  const latest = chain[chain.length - 1];

  // Baris yang baru ditutup di DB masih terbaca PENDING dari fetch di atas.
  if (isExpired(latest)) latest.status = "EXPIRED";

  return {
    root,
    latest,
    chain,
    product: first.product,
    buyer: first.buyer,
  };
}

export function canParticipate(
  offer: { buyerId: string; product: { sellerId: string } },
  userId: string,
) {
  return offer.buyerId === userId || offer.product.sellerId === userId;
}

export async function assertParticipant(offerId: string, userId: string) {
  const thread = await getOfferChain(offerId);
  if (!thread) return { error: "Tawaran tidak ditemukan." as const, thread: null };
  if (!canParticipate(thread.latest, userId)) {
    return { error: "Kamu tidak terlibat dalam tawaran ini." as const, thread: null };
  }
  return { error: null, thread };
}
