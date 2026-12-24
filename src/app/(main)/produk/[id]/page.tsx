import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Ban,
  CheckCircle2,
  ChevronRight,
  Eye,
  HandCoins,
  MapPin,
  MessageSquare,
  Pencil,
  ShieldCheck,
  Tag,
  UserRound,
} from "lucide-react";

import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { expireStaleOffers } from "@/lib/offers";
import {
  CONDITION_LABEL,
  OFFER_STATUS_LABEL,
  OFFER_STATUS_STYLE,
  STATUS_LABEL,
  STATUS_STYLE,
} from "@/lib/constants";
import { firstParam, formatDate, formatRupiah, timeAgo } from "@/lib/utils";
import { archiveProductAction, updateProductStatusAction } from "@/server/actions/product";
import { blockUserAction } from "@/server/actions/trust";
import { ProductGallery } from "@/components/produk/product-gallery";
import { ProductCard } from "@/components/produk/product-card";
import { WishlistButton } from "@/components/produk/wishlist-button";
import { OfferForm } from "@/components/produk/offer-form";
import { ReportForm } from "@/components/produk/report-form";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { StatusBanner } from "@/components/ui/status-banner";

type Params = {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const product = await prisma.product.findUnique({
    where: { id },
    select: { title: true, description: true },
  });
  if (!product) return { title: "Barang tidak ditemukan" };
  return {
    title: product.title,
    description: product.description.slice(0, 155),
  };
}

export default async function ProductDetailPage({ params, searchParams }: Params) {
  const { id } = await params;
  const query = await searchParams;
  const saved = firstParam(query.saved);
  const error = firstParam(query.error);
  const user = await getCurrentUser();

  await expireStaleOffers(id);

  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      category: true,
      campus: true,
      seller: {
        select: {
          id: true,
          name: true,
          fakultas: true,
          prodi: true,
          createdAt: true,
          campus: { select: { name: true } },
        },
      },
      offers: {
        orderBy: { createdAt: "desc" },
        include: {
          buyer: { select: { id: true, name: true } },
          proposedBy: { select: { id: true, name: true } },
        },
      },
      _count: { select: { offers: true } },
    },
  });

  if (!product) notFound();

  const isOwner = user?.id === product.sellerId;
  const isAdmin = user?.role === "ADMIN";
  if (!product.isActive && !isOwner && !isAdmin) notFound();

  const hiddenSellers = user
    ? (
        await prisma.userBlock.findMany({
          where: { OR: [{ blockerId: user.id }, { blockedId: user.id }] },
          select: { blockerId: true, blockedId: true },
        })
      ).map((block) => (block.blockerId === user.id ? block.blockedId : block.blockerId))
    : [];

  if (hiddenSellers.includes(product.sellerId)) notFound();

  const [wishlist, myOffer, related, sellerSoldCount] = await Promise.all([
    user
      ? prisma.wishlist.findUnique({
          where: { userId_productId: { userId: user.id, productId: product.id } },
        })
      : null,
    user && !isOwner
      ? prisma.offer.findFirst({
          where: {
            productId: product.id,
            buyerId: user.id,
            status: { in: ["PENDING", "COUNTERED", "ACCEPTED"] },
          },
          orderBy: { createdAt: "desc" },
        })
      : null,
    prisma.product.findMany({
      where: {
        categoryId: product.categoryId,
        id: { not: product.id },
        isActive: true,
        status: "AVAILABLE",
        ...(hiddenSellers.length ? { sellerId: { notIn: hiddenSellers } } : {}),
      },
      include: {
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
        category: { select: { name: true } },
        campus: { select: { name: true } },
        seller: { select: { name: true } },
      },
      take: 4,
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.count({
      where: { sellerId: product.sellerId, status: "SOLD" },
    }),
  ]);

  const pendingOffers = product.offers.filter((offer) => offer.status === "PENDING");

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      {saved || error ? (
        <StatusBanner tone={error ? "error" : "success"} className="mb-4">
          {error ?? saved}
        </StatusBanner>
      ) : null}

      <nav className="flex flex-wrap items-center gap-1 text-xs text-muted-strong">
        <Link href="/" className="hover:text-brand">Beranda</Link>
        <ChevronRight className="size-3" />
        <Link href={`/?kategori=${product.category.slug}`} className="hover:text-brand">
          {product.category.name}
        </Link>
        <ChevronRight className="size-3" />
        <span className="line-clamp-1 text-ink">{product.title}</span>
      </nav>

      <div className="mt-4 grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="order-1 lg:col-start-1 lg:row-start-1">
          <ProductGallery images={product.images.map((image) => image.url)} title={product.title} />
        </div>

        <div className="order-3 space-y-5 lg:col-start-1 lg:row-start-2">
          <section className="card p-5 sm:p-6">
            <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-ink">Deskripsi barang</h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-strong">
              {product.description}
            </p>

            <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-line pt-4 text-sm sm:grid-cols-4">
              <div>
                <dt className="text-xs text-muted-strong">Kondisi</dt>
                <dd className="font-semibold text-ink">{CONDITION_LABEL[product.condition]}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-strong">Kategori</dt>
                <dd className="font-semibold text-ink">{product.category.name}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-strong">Lokasi COD</dt>
                <dd className="font-semibold text-ink">{product.campus.name}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-strong">Dipasang</dt>
                <dd className="font-semibold text-ink">{formatDate(product.createdAt)}</dd>
              </div>
            </dl>
          </section>

          {isOwner || isAdmin ? (
            <section className="card p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-ink">Kelola barang</h2>
                  <p className="text-xs text-muted-strong">
                    {product._count.offers} tawaran masuk · {pendingOffers.length} masih menunggu
                  </p>
                </div>
                <Link href={`/produk/${product.id}/edit`} className="btn-secondary px-4 py-2 text-xs">
                  <Pencil className="size-3.5" /> Edit
                </Link>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {product.status === "AVAILABLE" ? (
                  <form action={updateProductStatusAction}>
                    <input type="hidden" name="productId" value={product.id} />
                    <input type="hidden" name="status" value="SOLD" />
                    <button className="btn-primary px-4 py-2 text-xs">
                      <CheckCircle2 className="size-3.5" /> Tandai terjual
                    </button>
                  </form>
                ) : null}

                {product.status === "BOOKED" ? (
                  <>
                    <form action={updateProductStatusAction}>
                      <input type="hidden" name="productId" value={product.id} />
                      <input type="hidden" name="status" value="SOLD" />
                      <button className="btn-primary px-4 py-2 text-xs">
                        <CheckCircle2 className="size-3.5" /> Selesai & tandai sold
                      </button>
                    </form>
                    <form action={updateProductStatusAction}>
                      <input type="hidden" name="productId" value={product.id} />
                      <input type="hidden" name="status" value="AVAILABLE" />
                      <button className="btn-secondary px-4 py-2 text-xs">
                        Batalkan booking
                      </button>
                    </form>
                  </>
                ) : null}

                {product.status === "SOLD" ? (
                  <form action={updateProductStatusAction}>
                    <input type="hidden" name="productId" value={product.id} />
                    <input type="hidden" name="status" value="AVAILABLE" />
                    <button className="btn-secondary px-4 py-2 text-xs">Jual lagi</button>
                  </form>
                ) : null}

                <form action={archiveProductAction}>
                  <input type="hidden" name="productId" value={product.id} />
                  <input type="hidden" name="restore" value={product.isActive ? "0" : "1"} />
                  <button className="btn-ghost px-3 py-2 text-xs">
                    {product.isActive ? "Sembunyikan" : "Aktifkan kembali"}
                  </button>
                </form>
              </div>

              {product.offers.length > 0 ? (
                <div className="mt-5 border-t border-line pt-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-ink">Tawaran terbaru</p>
                    <Link href="/tawaran" className="text-xs font-semibold text-brand hover:text-brand-dark">
                      Lihat semua
                    </Link>
                  </div>
                  <ul className="mt-3 space-y-2">
                    {product.offers.slice(0, 3).map((offer) => (
                      <li key={offer.id}>
                        <Link
                          href={`/tawaran/${offer.id}`}
                          className="flex items-center justify-between gap-3 rounded-lg border border-line px-3 py-2.5 transition hover:border-ink/20 hover:bg-brand-soft/40"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-ink">
                              {offer.buyer.name}
                              <span className="ml-1.5 text-xs font-normal text-muted-strong">
                                {offer.proposedBy.id === offer.buyerId ? "menawar" : "ditawar balik"}
                              </span>
                            </p>
                            <p className="text-xs text-muted-strong">{timeAgo(offer.createdAt)}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-semibold text-ink">{formatRupiah(offer.amount)}</p>
                            <span className={`badge mt-0.5 ${OFFER_STATUS_STYLE[offer.status]}`}>
                              {OFFER_STATUS_LABEL[offer.status]}
                            </span>
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </section>
          ) : null}

          <div className="card p-4">
            <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-ink">
              <Eye className="size-3.5 text-brand" /> Tips aman COD
            </p>
            <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-ink/75">
              <li>• Bertemu di area kampus yang ramai, bukan di tempat sepi.</li>
              <li>• Periksa barang sebelum membayar.</li>
              <li>• Gunakan fitur tawaran agar kesepakatan tercatat.</li>
            </ul>
          </div>
        </div>

        <aside className="order-2 space-y-4 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:sticky lg:top-[84px] lg:self-start">
          <div className="card p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge className={STATUS_STYLE[product.status]}>{STATUS_LABEL[product.status]}</Badge>
                <Badge className="chip chip-brand">{CONDITION_LABEL[product.condition]}</Badge>
                {!product.isActive ? (
                  <Badge className="chip chip-brand-muted">Disembunyikan</Badge>
                ) : null}
              </div>
              <WishlistButton
                productId={product.id}
                initialActive={Boolean(wishlist)}
                isLoggedIn={Boolean(user)}
              />
            </div>

            <h1 className="mt-4 font-[family-name:var(--font-display)] text-[26px] font-semibold leading-tight tracking-tight text-ink">
              {product.title}
            </h1>
            <p className="mt-2 font-[family-name:var(--font-display)] text-[32px] font-semibold tabular-nums tracking-tight text-ink">
              {formatRupiah(product.price)}
            </p>
            <p className="mt-1 text-xs text-muted-strong">
              {product._count.offers} tawaran · {timeAgo(product.createdAt)}
            </p>

            <div className="mt-4 flex flex-wrap gap-1.5">
              <span className="chip chip-cream">
                <MapPin className="size-3" /> {product.campus.name}
              </span>
              <span className="chip chip-cream">
                <Tag className="size-3" /> {product.category.name}
              </span>
              <span className="chip chip-cream">
                <ShieldCheck className="size-3" /> Email terverifikasi
              </span>
            </div>

            <div className="mt-5 flex items-center gap-3 rounded-lg border border-line bg-surface p-3">
              <Avatar name={product.seller.name} />
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-ink">{product.seller.name}</p>
                <p className="truncate text-xs text-muted-strong">
                  {product.seller.prodi ?? "Mahasiswa"} · {product.seller.campus?.name ?? product.campus.name}
                </p>
                <p className="text-[10px] text-muted-strong">
                  Aktif sejak {formatDate(product.seller.createdAt)} · {sellerSoldCount} barang
                  terjual
                </p>
              </div>
              {isOwner ? (
                <Badge className="chip chip-brand-muted ml-auto">Milikmu</Badge>
              ) : null}
            </div>

            {user && !isOwner ? (
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <form action={blockUserAction}>
                  <input type="hidden" name="userId" value={product.sellerId} />
                  <ConfirmButton
                    title={`Blokir ${product.seller.name}?`}
                    confirmLabel="Blokir penjual"
                    message="Semua barang penjual ini disembunyikan untukmu. Kalian tidak bisa saling menawar atau mengirim pesan baru. Blokir bisa dibuka kapan saja di halaman Akun."
                    className="btn-danger px-2.5 py-1.5 text-[11px]"
                  >
                    <Ban className="size-3" /> Blokir penjual
                  </ConfirmButton>
                </form>
                <ReportForm productId={product.id} />
              </div>
            ) : null}

            <div className="mt-5" id="tawar">
              {isOwner ? (
                <p className="rounded-lg border border-dashed border-line bg-[var(--color-cream)/0.6] px-3 py-3 text-center text-xs text-muted-strong">
                  Ini barangmu. Kelola tawaran dan status stok di panel di samping.
                </p>
              ) : !user ? (
                <div className="rounded-lg border border-brand/15 bg-brand-soft/50 p-4 text-center">
                  <p className="text-sm font-semibold text-brand-dark">Masuk untuk menawar</p>
                  <p className="mt-1 text-xs text-muted-strong">
                    Tawaran dan wishlist hanya tersedia untuk mahasiswa terverifikasi.
                  </p>
                  <Link href={`/login?next=/produk/${product.id}`} className="btn-primary mt-3 w-full text-sm">
                    <UserRound className="size-4" /> Masuk / Daftar
                  </Link>
                </div>
              ) : product.status !== "AVAILABLE" ? (
                <div className="rounded-lg border border-line bg-[var(--color-cream)/0.6] p-4 text-center">
                  <p className="text-sm font-semibold text-ink">
                    Barang sedang {STATUS_LABEL[product.status].toLowerCase()}
                  </p>
                  <p className="mt-1 text-xs text-muted-strong">
                    {product.status === "BOOKED"
                      ? "Sudah ada kesepakatan dengan pembeli lain. Pantau wishlist untuk update."
                      : "Barang sudah terjual. Cek barang serupa di bawah."}
                  </p>
                </div>
              ) : myOffer ? (
                <div className="rounded-lg border border-brand/15 bg-brand-soft/50 p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-brand-dark">Negosiasi berjalan</p>
                    <Badge className={OFFER_STATUS_STYLE[myOffer.status]}>
                      {OFFER_STATUS_LABEL[myOffer.status]}
                    </Badge>
                  </div>
                  <p className="mt-2 text-sm text-ink">
                    Penawaran terakhir: <strong>{formatRupiah(myOffer.amount)}</strong>
                  </p>
                  <p className="mt-1 text-xs text-muted-strong">
                    Lanjutkan diskusi dan respons tawaran di halaman negosiasi.
                  </p>
                  <Link href={`/tawaran/${myOffer.id}`} className="btn-primary mt-3 w-full text-sm">
                    <MessageSquare className="size-4" /> Buka negosiasi
                  </Link>
                </div>
              ) : (
                <OfferForm productId={product.id} price={product.price} />
              )}
            </div>
          </div>

          {isOwner && pendingOffers.length > 0 ? (
            <div className="card p-4">
              <p className="flex items-center gap-2 text-sm font-semibold text-ink">
                <HandCoins className="size-4 text-brand" /> {pendingOffers.length} tawaran menunggu
              </p>
              <Link href="/tawaran" className="mt-2 inline-flex text-xs font-semibold text-brand hover:text-brand-dark">
                Respons sekarang
              </Link>
            </div>
          ) : null}
        </aside>
      </div>

      {!isOwner && product.status === "AVAILABLE" ? (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper px-4 py-3 md:hidden">
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-[10px] uppercase tracking-wide text-muted-strong">Harga pasang</p>
              <p className="truncate font-[family-name:var(--font-display)] text-lg font-semibold tabular-nums text-ink">
                {formatRupiah(product.price)}
              </p>
            </div>
            <Link
              href={!user ? `/login?next=/produk/${product.id}` : myOffer ? `/tawaran/${myOffer.id}` : "#tawar"}
              className="btn-primary shrink-0 px-5 py-2.5 text-sm"
            >
              {user ? (myOffer ? "Buka negosiasi" : "Ajukan tawaran") : "Masuk untuk menawar"}
            </Link>
          </div>
        </div>
      ) : null}

      {related.length > 0 ? (
        <section className="mt-10">
          <div className="flex items-center justify-between">
            <h2 className="section-title">Barang serupa</h2>
            <Link href={`/?kategori=${product.category.slug}`} className="text-sm font-semibold text-brand hover:text-brand-dark">
              Lihat semua
            </Link>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
