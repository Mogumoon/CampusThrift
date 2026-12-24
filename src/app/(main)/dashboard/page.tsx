import type { Metadata } from "next";
import Link from "next/link";
import {
  Archive,
  Bookmark,
  CheckCircle2,
  ChevronRight,
  Eye,
  HandCoins,
  Inbox,
  Package,
  Pencil,
  Plus,
  RotateCcw,
  Wallet,
} from "lucide-react";

import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  OFFER_STATUS_LABEL,
  OFFER_STATUS_STYLE,
  STATUS_LABEL,
  STATUS_STYLE,
} from "@/lib/constants";
import { archiveProductAction, updateProductStatusAction } from "@/server/actions/product";
import { firstParam, formatRupiah, timeAgo } from "@/lib/utils";
import { expireStaleOffers } from "@/lib/offers";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusBanner } from "@/components/ui/status-banner";

export const metadata: Metadata = { title: "Dashboard Penjual" };

export default async function DashboardPage({
  searchParams,
}: PageProps<"/dashboard">) {
  const user = await requireUser();
  const params = await searchParams;
  const tab = firstParam(params.tab as string | string[] | undefined) === "arsip" ? "arsip" : "aktif";
  const error = firstParam(params.error as string | string[] | undefined);
  const saved = firstParam(params.saved as string | string[] | undefined);

  await expireStaleOffers();

  const [products, stats, pendingOffers, wishlistCount, soldTotal, archivedCount] =
    await Promise.all([
      prisma.product.findMany({
        where: { sellerId: user.id, isActive: tab === "aktif" },
        orderBy: { createdAt: "desc" },
        include: {
          images: { orderBy: { sortOrder: "asc" }, take: 1 },
          category: { select: { name: true } },
          _count: { select: { offers: true, wishlists: true } },
        },
      }),
      prisma.product.groupBy({
        by: ["status"],
        where: { sellerId: user.id, isActive: true },
        _count: { _all: true },
      }),
      prisma.offer.findMany({
        where: { product: { sellerId: user.id }, status: "PENDING" },
        orderBy: { createdAt: "desc" },
        take: 5,
        include: {
          product: { select: { id: true, title: true } },
          buyer: { select: { name: true } },
          proposedBy: { select: { id: true, name: true } },
        },
      }),
      prisma.wishlist.count({ where: { product: { sellerId: user.id } } }),
      prisma.offer.aggregate({
        where: {
          status: "ACCEPTED",
          product: { sellerId: user.id, status: "SOLD" },
        },
        _sum: { amount: true },
      }),
      prisma.product.count({ where: { sellerId: user.id, isActive: false } }),
    ]);

  const countByStatus = (status: string) =>
    stats.find((row) => row.status === status)?._count._all ?? 0;

  const cards = [
    {
      label: "Barang tersedia",
      value: countByStatus("AVAILABLE"),
      icon: Package,
      tone: "bg-[var(--color-brand-soft)] text-ink",
    },
    {
      label: "Sedang dibooking",
      value: countByStatus("BOOKED"),
      icon: Bookmark,
      tone: "bg-[var(--color-warning-soft)] text-[var(--color-warning-text)]",
    },
    {
      label: "Sudah terjual",
      value: countByStatus("SOLD"),
      icon: CheckCircle2,
      tone: "bg-[var(--color-success-soft)] text-[var(--color-success-text)]",
    },
    {
      label: "Total nilai terjual",
      value: formatRupiah(soldTotal._sum.amount ?? 0),
      icon: Wallet,
      tone: "bg-[var(--color-brand-soft)] text-ink",
      wide: true,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Toko saya</p>
          <h1 className="mt-1 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-ink">
            Dashboard penjual
          </h1>
          <p className="mt-1 text-sm text-muted-strong">
            Kelola stok, respons tawaran, dan pantau performa barangmu.
          </p>
        </div>
        <Link href="/produk/baru" className="btn-primary">
          <Plus className="size-4" /> Pasang barang
        </Link>
      </div>

      {error ? (
        <StatusBanner tone="error" className="mt-4">
          {error}
        </StatusBanner>
      ) : null}
      {saved ? (
        <StatusBanner tone="success" className="mt-4">
          {saved}
        </StatusBanner>
      ) : null}

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className={`card p-4 ${card.wide ? "col-span-2 lg:col-span-1" : ""}`}>
            <span className={`flex size-8 items-center justify-center rounded-full ${card.tone}`}>
              <card.icon className="size-4" />
            </span>
            <p className="mt-3 text-xl font-semibold tracking-tight text-ink">{card.value}</p>
            <p className="text-[11px] text-muted-strong">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="card flex items-center gap-3 p-3.5">
          <span className="flex size-8 items-center justify-center rounded-full bg-[var(--color-brand-soft)] text-brand">
            <Inbox className="size-4" />
          </span>
          <div>
            <p className="text-sm font-medium text-ink">{pendingOffers.length} tawaran menunggu</p>
            <Link href="/tawaran" className="text-[11px] text-muted-strong hover:text-ink">
              Respons sekarang
            </Link>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-3.5">
          <span className="flex size-8 items-center justify-center rounded-full bg-[var(--color-brand-soft)] text-brand">
            <Eye className="size-4" />
          </span>
          <div>
            <p className="text-sm font-medium text-ink">{wishlistCount} simpanan wishlist</p>
            <p className="text-[11px] text-muted-strong">dari mahasiswa lain</p>
          </div>
        </div>
        <div className="card flex items-center gap-3 p-3.5">
          <span className="flex size-8 items-center justify-center rounded-full bg-[var(--color-cream)] text-brand">
            <Archive className="size-4" />
          </span>
          <div>
            <p className="text-sm font-medium text-ink">{archivedCount} barang diarsipkan</p>
            <Link href="/dashboard?tab=arsip" className="text-[11px] text-muted-strong hover:text-ink">
              Lihat arsip
            </Link>
          </div>
        </div>
      </div>

      {pendingOffers.length > 0 ? (
        <section className="mt-6 card p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
              <HandCoins className="size-4 text-brand" /> Perlu respons
            </h2>
            <Link href="/tawaran" className="text-xs font-semibold text-brand hover:text-brand-dark">
              Semua tawaran
            </Link>
          </div>
          <ul className="mt-3 divide-y divide-line">
            {pendingOffers.map((offer) => (
              <li key={offer.id}>
                <Link
                  href={`/tawaran/${offer.id}`}
                  className="flex items-center justify-between gap-3 py-2.5 transition hover:text-brand"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-ink">
                      {offer.buyer.name} · {offer.product.title}
                    </p>
                    <p className="text-[11px] text-muted-strong">
                      {offer.proposedBy.id === offer.buyerId ? "menawar" : "harga balik"} ·{" "}
                      {timeAgo(offer.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-ink">{formatRupiah(offer.amount)}</span>
                    <Badge className={OFFER_STATUS_STYLE[offer.status]}>
                      {OFFER_STATUS_LABEL[offer.status]}
                    </Badge>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="mt-6 flex items-center justify-between">
        <div className="flex gap-2">
          <Link
            href="/dashboard"
            className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
              tab === "aktif" ? "bg-brand text-white" : "bg-surface text-ink ring-1 ring-line"
            }`}
          >
            Barang aktif
          </Link>
          <Link
            href="/dashboard?tab=arsip"
            className={`rounded-full px-4 py-2 text-xs font-semibold transition ${
              tab === "arsip" ? "bg-brand text-white" : "bg-surface text-ink ring-1 ring-line"
            }`}
          >
            Arsip ({archivedCount})
          </Link>
        </div>
      </div>

      <div className="mt-3 card overflow-hidden">
        {products.length > 0 ? (
          <ul className="divide-y divide-line">
            {products.map((product) => (
              <li key={product.id} className="p-3 sm:p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <Link href={`/produk/${product.id}`} className="flex min-w-0 flex-1 items-center gap-3">
                    <div className="size-16 shrink-0 overflow-hidden rounded-lg border border-line bg-paper-deep">
                      {product.images[0]?.url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={product.images[0].url}
                          alt={product.title}
                          className="size-full object-cover"
                        />
                      ) : null}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge className={STATUS_STYLE[product.status]}>
                          {STATUS_LABEL[product.status]}
                        </Badge>
                        <span className="text-[10px] text-muted-strong">{product.category.name}</span>
                      </div>
                      <p className="mt-1 truncate text-sm font-semibold text-ink">{product.title}</p>
                      <p className="text-xs text-muted-strong">
                        {formatRupiah(product.price)} · {product._count.offers} tawaran ·{" "}
                        {product._count.wishlists} wishlist
                      </p>
                    </div>
                  </Link>

                  <div className="flex flex-wrap items-center gap-1.5 sm:justify-end">
                    {product.status === "AVAILABLE" ? (
                      <form action={updateProductStatusAction}>
                        <input type="hidden" name="productId" value={product.id} />
                        <input type="hidden" name="status" value="SOLD" />
                        <button className="btn-primary px-3 py-1.5 text-[11px]">
                          <CheckCircle2 className="size-3" /> Terjual
                        </button>
                      </form>
                    ) : null}
                    {product.status === "BOOKED" ? (
                      <>
                        <form action={updateProductStatusAction}>
                          <input type="hidden" name="productId" value={product.id} />
                          <input type="hidden" name="status" value="SOLD" />
                          <button className="btn-primary px-3 py-1.5 text-[11px]">
                            <CheckCircle2 className="size-3" /> Selesai
                          </button>
                        </form>
                        <form action={updateProductStatusAction}>
                          <input type="hidden" name="productId" value={product.id} />
                          <input type="hidden" name="status" value="AVAILABLE" />
                          <button className="btn-secondary px-3 py-1.5 text-[11px]">Batalkan</button>
                        </form>
                      </>
                    ) : null}
                    {product.status === "SOLD" ? (
                      <form action={updateProductStatusAction}>
                        <input type="hidden" name="productId" value={product.id} />
                        <input type="hidden" name="status" value="AVAILABLE" />
                        <button className="btn-secondary px-3 py-1.5 text-[11px]">
                          <RotateCcw className="size-3" /> Jual lagi
                        </button>
                      </form>
                    ) : null}

                    <Link
                      href={`/produk/${product.id}/edit`}
                      className="btn-ghost px-2.5 py-1.5 text-[11px]"
                    >
                      <Pencil className="size-3" /> Edit
                    </Link>
                    <form action={archiveProductAction}>
                      <input type="hidden" name="productId" value={product.id} />
                      <input type="hidden" name="restore" value={tab === "arsip" ? "1" : "0"} />
                      <button className="btn-ghost px-2.5 py-1.5 text-[11px]">
                        {tab === "arsip" ? (
                          <><RotateCcw className="size-3" /> Aktifkan</>
                        ) : (
                          <><Archive className="size-3" /> Arsipkan</>
                        )}
                      </button>
                    </form>
                    <Link
                      href={`/produk/${product.id}`}
                      className="flex size-8 items-center justify-center rounded-full text-muted-strong hover:bg-[var(--color-brand-soft)] hover:text-[var(--color-brand)]"
                      aria-label="Lihat barang"
                    >
                      <ChevronRight className="size-4" />
                    </Link>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="p-4">
            <EmptyState
              icon={<Package className="size-6" />}
              title={tab === "arsip" ? "Arsip kosong" : "Belum ada barang"}
              description={
                tab === "arsip"
                  ? "Barang yang kamu sembunyikan akan muncul di sini dan bisa diaktifkan lagi."
                  : "Pasang barang pertamamu dan mulai negosiasi dengan sesama mahasiswa Gunadarma."
              }
              action={{ href: "/produk/baru", label: "Pasang barang" }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
