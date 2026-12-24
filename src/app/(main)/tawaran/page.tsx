import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronRight,
  HandCoins,
  MessageSquare,
} from "lucide-react";

import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  OFFER_STATUS_LABEL,
  OFFER_STATUS_STYLE,
  STATUS_LABEL,
  STATUS_STYLE,
} from "@/lib/constants";
import { firstParam, formatRupiah, timeAgo } from "@/lib/utils";
import { expireStaleOffers } from "@/lib/offers";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { RecommendedProducts } from "@/components/produk/recommended-products";

export const metadata: Metadata = { title: "Tawaran" };

type OfferRow = Awaited<ReturnType<typeof fetchOffers>>[number];

async function fetchOffers(userId: string) {
  await expireStaleOffers();

  return prisma.offer.findMany({
    where: {
      OR: [{ buyerId: userId }, { product: { sellerId: userId } }],
    },
    orderBy: { createdAt: "desc" },
    include: {
      product: {
        include: {
          images: { orderBy: { sortOrder: "asc" }, take: 1 },
          seller: { select: { name: true } },
        },
      },
      buyer: { select: { id: true, name: true } },
      proposedBy: { select: { id: true, name: true } },
    },
  });
}

function groupThreads(offers: OfferRow[]) {
  const byId = new Map(offers.map((offer) => [offer.id, offer]));
  const groups = new Map<string, OfferRow[]>();

  for (const offer of offers) {
    let rootId = offer.id;
    let current = offer;
    const guard = new Set<string>([offer.id]);

    while (current.parentOfferId && byId.has(current.parentOfferId)) {
      if (guard.has(current.parentOfferId)) break;
      guard.add(current.parentOfferId);
      current = byId.get(current.parentOfferId)!;
      rootId = current.id;
    }

    const list = groups.get(rootId) ?? [];
    list.push(offer);
    groups.set(rootId, list);
  }

  return [...groups.entries()]
    .map(([rootId, items]) => {
      const sorted = [...items].sort(
        (a, b) => a.createdAt.getTime() - b.createdAt.getTime(),
      );
      return {
        rootId,
        latest: sorted[sorted.length - 1],
        count: sorted.length,
      };
    })
    .sort((a, b) => b.latest.createdAt.getTime() - a.latest.createdAt.getTime());
}

export default async function OffersPage({ searchParams }: PageProps<"/tawaran">) {
  const user = await requireUser();
  const params = await searchParams;
  const tab = firstParam(params.tab as string | string[] | undefined) === "keluar" ? "keluar" : "masuk";

  const offers = await fetchOffers(user.id);
  const threads = groupThreads(offers);

  const incoming = threads.filter((thread) => thread.latest.product.sellerId === user.id);
  const outgoing = threads.filter((thread) => thread.latest.buyerId === user.id);
  const visible = tab === "masuk" ? incoming : outgoing;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Negosiasi</p>
          <h1 className="mt-1 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-ink">
            Tawaran
          </h1>
          <p className="mt-1 max-w-xl text-sm text-muted-strong">
            Terima, tolak, atau ajukan harga balik. Kesepakatan otomatis mengubah status
            stok menjadi Booked.
          </p>
        </div>
      </div>

      <div className="hide-scrollbar mt-6 flex gap-2 overflow-x-auto">
        <Link
          href="/tawaran?tab=masuk"
          className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-4 text-xs font-semibold transition sm:min-h-0 sm:py-2 ${
            tab === "masuk" ? "bg-brand text-white" : "bg-surface text-ink ring-1 ring-line"
          }`}
        >
          <ArrowDownLeft className="size-3.5" /> Masuk
          <span className="text-[11px] opacity-70">{incoming.length}</span>
        </Link>
        <Link
          href="/tawaran?tab=keluar"
          className={`inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-4 text-xs font-semibold transition sm:min-h-0 sm:py-2 ${
            tab === "keluar" ? "bg-brand text-white" : "bg-surface text-ink ring-1 ring-line"
          }`}
        >
          <ArrowUpRight className="size-3.5" /> Saya menawar
          <span className="text-[11px] opacity-70">{outgoing.length}</span>
        </Link>
      </div>

      <div className="mt-5 space-y-3">
        {visible.length > 0 ? (
          visible.map((thread) => {
            const offer = thread.latest;
            const cover = offer.product.images[0]?.url;
            const counterpart =
              tab === "masuk" ? offer.buyer.name : offer.product.seller.name;

            return (
              <Link
                key={thread.rootId}
                href={`/tawaran/${offer.id}`}
                className="card flex flex-col gap-3 p-3 transition hover:border-ink/20 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="size-16 shrink-0 overflow-hidden rounded-lg border border-line bg-paper-deep">
                    {cover ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={cover} alt={offer.product.title} className="size-full object-cover" />
                    ) : null}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">{offer.product.title}</p>
                    <p className="mt-0.5 truncate text-xs text-muted-strong">
                      {tab === "masuk" ? "Dari" : "Kepada"} {counterpart} · {thread.count}x negosiasi
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                      <Badge className={OFFER_STATUS_STYLE[offer.status]}>
                        {OFFER_STATUS_LABEL[offer.status]}
                      </Badge>
                      <Badge className={STATUS_STYLE[offer.product.status]}>
                        Stok: {STATUS_LABEL[offer.product.status]}
                      </Badge>
                      <span className="text-[10px] text-muted-strong">{timeAgo(offer.createdAt)}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4 border-t border-line pt-2 sm:block sm:border-0 sm:pt-0 sm:text-right">
                  <div>
                    <p className="text-[10px] text-muted-strong">Nominal terakhir</p>
                    <p className="text-lg font-semibold text-ink">{formatRupiah(offer.amount)}</p>
                    {offer.proposedBy.id === offer.buyerId ? (
                      <p className="text-[10px] text-muted-strong">oleh pembeli</p>
                    ) : (
                      <p className="text-[10px] text-[var(--color-warning-text)]">tawaran balik penjual</p>
                    )}
                  </div>
                  <span className="hidden items-center gap-1 text-xs font-semibold text-brand sm:mt-1 sm:flex sm:justify-end">
                    <MessageSquare className="size-3.5" /> Buka
                    <ChevronRight className="size-3.5" />
                  </span>
                </div>
              </Link>
            );
          })
        ) : (
          <>
            <EmptyState
              icon={<HandCoins className="size-6" />}
              title={tab === "masuk" ? "Belum ada tawaran masuk" : "Belum ada tawaran keluar"}
              description={
                tab === "masuk"
                  ? "Saat ada mahasiswa yang menawar barangmu, negosiasinya akan muncul di sini."
                  : "Temukan barang yang cocok, lalu ajukan harga melalui halaman detail barang."
              }
              action={{ href: tab === "masuk" ? "/produk/baru" : "/", label: tab === "masuk" ? "Pasang barang" : "Jelajahi katalog" }}
            />
            <RecommendedProducts userId={user.id} />
          </>
        )}
      </div>
    </div>
  );
}
