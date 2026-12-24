import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowLeftRight,
  CheckCircle2,
  ChevronRight,
  MapPin,
  MessageSquare,
} from "lucide-react";

import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { canParticipate, getOfferChain } from "@/lib/offers";
import {
  OFFER_STATUS_LABEL,
  OFFER_STATUS_STYLE,
  STATUS_LABEL,
  STATUS_STYLE,
} from "@/lib/constants";
import { expiresIn, firstParam, formatDateTime, formatRupiah, hoursUntil } from "@/lib/utils";
import { OfferActionPanel } from "@/components/tawaran/offer-action-panel";
import { ChatBox } from "@/components/tawaran/chat-box";
import { NegotiationTabs } from "@/components/tawaran/negotiation-tabs";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { StatusBanner } from "@/components/ui/status-banner";

export const metadata: Metadata = { title: "Ruang Negosiasi" };

export default async function OfferThreadPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;

  const thread = await getOfferChain(id);
  if (!thread) notFound();
  if (!canParticipate(thread.latest, user.id)) notFound();

  // 200 pesan terbaru, dibalik ke urutan kronologis untuk render chat.
  const messages = (
    await prisma.chatMessage.findMany({
      where: { offerId: thread.root.id },
      orderBy: { createdAt: "desc" },
      include: { sender: { select: { id: true, name: true } } },
      take: 200,
    })
  ).reverse();

  const { product } = thread;
  const isSeller = product.sellerId === user.id;
  const counterpart = isSeller ? thread.buyer : product.seller;
  const accepted = thread.chain.find((offer) => offer.status === "ACCEPTED");
  const latest = thread.latest;
  const latestFromViewer = latest.proposedById === user.id;
  const hoursLeft = hoursUntil(latest.expiresAt);
  const dealSummary =
    latest.status === "PENDING"
      ? latestFromViewer
        ? `Menunggu balasan ${isSeller ? thread.buyer.name : "penjual"} untuk tawaran ${formatRupiah(latest.amount)}.`
        : `Menunggu balasan Anda untuk tawaran ${formatRupiah(latest.amount)}.`
      : latest.status === "ACCEPTED"
        ? `Disepakati ${formatRupiah(latest.amount)}, barang ${product.status === "SOLD" ? "sudah terjual" : "dibooking"}.`
        : latest.status === "REJECTED"
          ? "Tawaran terakhir ditolak. Kamu masih bisa membuka tawaran baru."
          : latest.status === "EXPIRED"
            ? "Tawaran terakhir kedaluwarsa. Ajukan nominal baru kalau masih minat."
            : "Negosiasi sudah selesai. Riwayat tetap tersimpan di bawah.";
  const error = firstParam(query.error as string | string[] | undefined);
  const saved = firstParam(query.saved as string | string[] | undefined);
  const hasSidebar = Boolean(accepted);

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <Link href="/tawaran" className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-strong hover:text-brand">
        <ArrowLeft className="size-3.5" /> Semua tawaran
      </Link>

      <div className="mt-3 card overflow-hidden">
        <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
          <div className="size-20 shrink-0 overflow-hidden rounded-lg border border-line bg-paper-deep">
            {product.images[0]?.url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={product.images[0].url}
                alt={product.title}
                className="size-full object-cover"
              />
            ) : null}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge className={OFFER_STATUS_STYLE[thread.latest.status]}>
                Tawaran: {OFFER_STATUS_LABEL[thread.latest.status]}
              </Badge>
              <Badge className={STATUS_STYLE[product.status]}>
                Stok: {STATUS_LABEL[product.status]}
              </Badge>
            </div>
            <Link
              href={`/produk/${product.id}`}
              className="mt-1.5 block truncate text-lg font-semibold text-ink hover:text-brand"
            >
              {product.title}
            </Link>
            <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-strong">
              <span>Harga pasang {formatRupiah(product.price)}</span>
              <span className="flex items-center gap-1">
                <MapPin className="size-3" /> COD sesuai kampus penjual
              </span>
            </p>
          </div>
          <Link href={`/produk/${product.id}`} className="btn-secondary shrink-0 px-4 py-2 text-xs">
            Lihat barang <ChevronRight className="size-3.5" />
          </Link>
        </div>

        <div className="grid gap-3 border-t border-line bg-[var(--color-cream)/0.5] px-4 py-3 text-sm sm:grid-cols-2">
          <div className="flex items-center gap-2">
            <Avatar name={isSeller ? thread.buyer.name : product.seller.name} size="sm" />
            <div className="min-w-0">
              <p className="text-[10px] uppercase tracking-wide text-muted-strong">Pihak lawan</p>
              <p className="truncate text-sm font-semibold text-ink">{counterpart.name}</p>
            </div>
          </div>
          <div className="sm:text-right">
            <p className="text-[10px] uppercase tracking-wide text-muted-strong">Tawaran terakhir</p>
            <p className="text-sm font-semibold text-ink">
              {formatRupiah(thread.latest.amount)}{" "}
              <span className="text-[11px] font-normal text-muted-strong">
                oleh {thread.latest.proposedBy.id === user.id ? "kamu" : counterpart.name}
              </span>
            </p>
            {thread.latest.status === "PENDING" ? (
              hoursLeft < 24 ? (
                <span className="badge badge-warning mt-1 font-bold">
                  {expiresIn(thread.latest.expiresAt)}
                </span>
              ) : (
                <p className="text-[10px] font-medium text-[var(--color-warning-text)]">
                  Berlaku {expiresIn(thread.latest.expiresAt)}
                </p>
              )
            ) : null}
          </div>
        </div>
      </div>

      {error ? (
        <StatusBanner tone="error" className="mt-3">
          {error}
        </StatusBanner>
      ) : null}
      {saved ? (
        <StatusBanner tone="success" className="mt-3">
          {saved}
        </StatusBanner>
      ) : null}

      <div className={`mt-5 grid gap-5 ${hasSidebar ? "lg:grid-cols-[1.1fr_0.9fr]" : ""}`}>
        <div>
          <NegotiationTabs
            timeline={
          <section className="card p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-[family-name:var(--font-display)] text-[15px] font-semibold text-ink">
                Riwayat negosiasi
              </h2>
              <span className="text-[10px] text-muted-strong">{thread.chain.length} penawaran</span>
            </div>

            <p className="mt-2 rounded-lg border border-line bg-[var(--color-cream)/0.6] px-3 py-2 text-xs text-muted-strong">
              {dealSummary}
            </p>

            <ol className="mt-4 space-y-3">
              {thread.chain.map((offer, index) => {
                const fromViewer = offer.proposedBy.id === user.id;
                const isBuyerOffer = offer.proposedBy.id === offer.buyerId;
                const isActive = offer.id === thread.latest.id && offer.status === "PENDING";
                return (
                  <li key={offer.id} className="relative flex gap-3">
                    {index < thread.chain.length - 1 ? (
                      <span className="absolute left-[15px] top-8 h-[calc(100%-8px)] w-px bg-line" />
                    ) : null}
                    <span
                      className={`relative z-10 mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full ${
                        isActive
                          ? "bg-[var(--color-brand)] text-white"
                          : fromViewer
                            ? "bg-[var(--color-brand-soft)] text-[var(--color-brand-dark)]"
                            : "bg-[var(--color-cream)] text-[var(--color-warning-text)]"
                      }`}
                    >
                      <ArrowLeftRight className="size-3.5" />
                    </span>
                    <div
                      className={`min-w-0 flex-1 rounded-xl border px-3.5 py-3 ${
                        isActive
                          ? "border-2 border-brand bg-[var(--color-brand-soft)/0.4]"
                          : "border-line bg-surface"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs text-muted-strong">
                          <span className="font-semibold text-ink">
                            {fromViewer ? "Kamu" : offer.proposedBy.name}
                          </span>{" "}
                          {isBuyerOffer ? "mengajukan tawaran" : "mengajukan harga balik"}
                        </p>
                        <Badge className={OFFER_STATUS_STYLE[offer.status]}>
                          {OFFER_STATUS_LABEL[offer.status]}
                        </Badge>
                      </div>
                      <p
                        className={`mt-1 font-[family-name:var(--font-display)] tabular-nums ${
                          isActive
                            ? "text-[22px] font-semibold text-ink"
                            : "text-lg font-semibold text-muted-strong"
                        }`}
                      >
                        {formatRupiah(offer.amount)}
                      </p>
                      <p className="text-[10px] text-muted-strong">
                        {offer.amount === product.price
                          ? "Sama dengan harga pasang"
                          : offer.amount < product.price
                            ? `${formatRupiah(product.price - offer.amount)} di bawah harga awal`
                            : `${formatRupiah(offer.amount - product.price)} di atas harga awal`}
                      </p>
                      {offer.message ? (
                        <p className="mt-1 rounded-lg bg-[var(--color-cream)] px-2.5 py-1.5 text-xs text-muted-strong">
                          “{offer.message}”
                        </p>
                      ) : null}
                      <p className="mt-1.5 flex flex-wrap items-center gap-x-2 text-[10px] text-muted-strong">
                        <span>{formatDateTime(offer.createdAt)}</span>
                        {isActive ? (
                          <span className="font-medium text-[var(--color-warning-text)]">
                            Berlaku {expiresIn(offer.expiresAt)}
                          </span>
                        ) : null}
                      </p>
                      {isActive ? (
                        <div className="mt-3 border-t border-line pt-3">
                          <p className="mb-3 rounded-lg border border-line bg-[var(--color-cream)/0.6] px-3 py-2 text-[11px] leading-relaxed text-muted-strong">
                            Terima, tolak, atau ajukan harga balik. Kalau deal, barang otomatis
                            Booked; setelah COD, penjual menandai Sold di dashboard.
                          </p>
                          <OfferActionPanel
                            offerId={offer.id}
                            amount={offer.amount}
                            price={product.price}
                            status={offer.status}
                            proposedById={offer.proposedById}
                            viewerId={user.id}
                            redirectTo={`/tawaran/${offer.id}`}
                            expiresAt={offer.expiresAt}
                          />
                        </div>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ol>
          </section>
            }
            chat={
          <ChatBox
            offerId={thread.root.id}
            currentUserId={user.id}
            initialMessages={messages.map((message) => ({
              id: message.id,
              body: message.body,
              senderId: message.senderId,
              senderName: message.sender.name,
              createdAt: message.createdAt.toISOString(),
            }))}
          />
            }
          />
          {isSeller ? (
            <Link href="/dashboard" className="btn-secondary mt-5 w-full text-xs">
              <MessageSquare className="size-3.5" /> Kelola stok di dashboard
            </Link>
          ) : null}
        </div>

        {hasSidebar ? (
          <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            {accepted ? (
              <div className="card p-4">
                <div className="rounded-lg border border-[var(--color-success)/0.2] bg-[var(--color-success-soft)] p-3">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--color-success-text)]">
                    <CheckCircle2 className="size-3.5" /> Kesepakatan tercapai
                  </p>
                  <p className="mt-1 text-xs text-[var(--color-success-text)]">
                    Harga deal {formatRupiah(accepted.amount)}. Barang berstatus Booked
                    sampai penjual menandai Sold.
                  </p>
                </div>
              </div>
            ) : null}
          </aside>
        ) : null}
      </div>
    </div>
  );
}
