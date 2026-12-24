import type { Metadata } from "next";
import Link from "next/link";
import type { Prisma } from "@prisma/client";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Plus, Search, X } from "lucide-react";
import { Suspense } from "react";

import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { CAMPUSES, CATEGORIES, PRODUCT_CONDITIONS } from "@/lib/constants";
import { firstParam, formatRupiah } from "@/lib/utils";
import { ProductCard } from "@/components/produk/product-card";
import { EmptyState } from "@/components/ui/empty-state";
import { SidebarFilter } from "@/components/catalog/sidebar-filter";
import { SortSelect } from "@/components/catalog/sort-select";

export const metadata: Metadata = {
  title: "Jelajah Barang Bekas Mahasiswa Gunadarma",
};

const PAGE_SIZE = 12;

const sortOptions = {
  terbaru: { createdAt: "desc" },
  termurah: { price: "asc" },
  termahal: { price: "desc" },
} as const;

type SortKey = keyof typeof sortOptions;

const statusTabs = [
  { key: "AVAILABLE", label: "Tersedia" },
  { key: "BOOKED", label: "Booked" },
  { key: "ALL", label: "Semua" },
  { key: "SOLD", label: "Terjual" },
] as const;

async function CatalogContent({ searchParams }: PageProps<"/">) {
  const params = await searchParams;
  const q = firstParam(params.q as string | string[] | undefined)?.trim() ?? "";
  const kategori = firstParam(params.kategori as string | string[] | undefined) ?? "";
  const kampus = firstParam(params.kampus as string | string[] | undefined) ?? "";
  const sort = (firstParam(params.sort as string | string[] | undefined) ?? "terbaru") as SortKey;
  const status = firstParam(params.status as string | string[] | undefined) ?? "AVAILABLE";
  const condition = firstParam(params.condition as string | string[] | undefined) ?? "";
  const priceMin = firstParam(params.priceMin as string | string[] | undefined) ?? "";
  const priceMax = firstParam(params.priceMax as string | string[] | undefined) ?? "";
  const page = Math.max(1, Number(firstParam(params.page as string | string[] | undefined)) || 1);

  const where: Prisma.ProductWhereInput = { isActive: true };

  if (status !== "ALL" && ["AVAILABLE", "BOOKED", "SOLD"].includes(status)) {
    where.status = status as "AVAILABLE" | "BOOKED" | "SOLD";
  }
  if (kategori) where.category = { slug: kategori };
  if (kampus) where.campus = { slug: kampus };
  if (condition) where.condition = condition as "NEW" | "LIKE_NEW" | "GOOD" | "FAIR";
  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
    ];
  }
  if (priceMin || priceMax) {
    where.price = {};
    if (priceMin) where.price.gte = Number(priceMin);
    if (priceMax) where.price.lte = Number(priceMax);
  }

  const viewer = await getCurrentUser();
  if (viewer) {
    const blocks = await prisma.userBlock.findMany({
      where: { OR: [{ blockerId: viewer.id }, { blockedId: viewer.id }] },
      select: { blockerId: true, blockedId: true },
    });
    const hidden = blocks.map((block) =>
      block.blockerId === viewer.id ? block.blockedId : block.blockerId,
    );
    if (hidden.length) where.sellerId = { notIn: hidden };
  }

  const orderBy = sortOptions[sort] ?? sortOptions.terbaru;

  const [products, total, availableCount, avgPriceAgg, campusCount, latestProduct] = await Promise.all([
    prisma.product.findMany({
      where,
      orderBy,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
        category: { select: { name: true } },
        campus: { select: { name: true } },
        seller: { select: { name: true } },
      },
    }),
    prisma.product.count({ where }),
    prisma.product.count({ where: { isActive: true, status: "AVAILABLE" } }),
    prisma.product.aggregate({
      _avg: { price: true },
      where: { isActive: true, status: "AVAILABLE" },
    }),
    prisma.campus.count(),
    prisma.product.findFirst({
      where: { isActive: true, status: "AVAILABLE" },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        title: true,
        price: true,
        campus: { select: { name: true } },
        images: { orderBy: { sortOrder: "asc" }, take: 1 },
      },
    }),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const averagePrice = Math.round(avgPriceAgg._avg.price ?? 0);

  const wishlisted = viewer
    ? new Set(
        (
          await prisma.wishlist.findMany({
            where: {
              userId: viewer.id,
              productId: { in: products.map((product) => product.id) },
            },
            select: { productId: true },
          })
        ).map((row) => row.productId),
      )
    : new Set<string>();

  function buildQuery(overrides: Record<string, string | number | undefined>) {
    const next = new URLSearchParams();
    const current: Record<string, string> = {
      q,
      kategori,
      kampus,
      sort,
      status,
      condition,
      priceMin,
      priceMax,
    };
    Object.entries({ ...current, page: String(page), ...overrides }).forEach(
      ([key, value]) => {
        if (
          value &&
          !(key === "sort" && value === "terbaru") &&
          !(key === "status" && value === "AVAILABLE") &&
          !(key === "page" && value === "1")
        ) {
          next.set(key, String(value));
        }
      },
    );
    const query = next.toString();
    return query ? `/?${query}` : "/";
  }

  const filterValues = {
    priceMin,
    priceMax,
    category: kategori,
    condition,
    campus: kampus,
    q,
    status,
    sort,
  };

  const activeFilters: { key: string; label: string; href: string }[] = [];
  if (q) {
    activeFilters.push({ key: "q", label: `“${q}”`, href: buildQuery({ q: undefined, page: 1 }) });
  }
  const categoryName = CATEGORIES.find((category) => category.slug === kategori)?.name;
  if (categoryName) {
    activeFilters.push({
      key: "kategori",
      label: categoryName,
      href: buildQuery({ kategori: undefined, page: 1 }),
    });
  }
  const campusName = CAMPUSES.find((campus) => campus.slug === kampus)?.name;
  if (campusName) {
    activeFilters.push({
      key: "kampus",
      label: campusName,
      href: buildQuery({ kampus: undefined, page: 1 }),
    });
  }
  const conditionName = PRODUCT_CONDITIONS.find((item) => item.value === condition)?.label;
  if (conditionName) {
    activeFilters.push({
      key: "condition",
      label: `Kondisi: ${conditionName}`,
      href: buildQuery({ condition: undefined, page: 1 }),
    });
  }
  if (priceMin || priceMax) {
    const minLabel = priceMin ? formatRupiah(Number(priceMin)) : "Rp 0";
    const maxLabel = priceMax ? formatRupiah(Number(priceMax)) : "Rp 1.5jt+";
    activeFilters.push({
      key: "harga",
      label: `${minLabel} – ${maxLabel}`,
      href: buildQuery({ priceMin: undefined, priceMax: undefined, page: 1 }),
    });
  }

  return (
    <div className="bg-paper">
      <div className="mx-auto max-w-7xl px-4 pt-5 sm:px-6">
        <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4 lg:gap-3.5">
          <section className="relative col-span-2 flex flex-col justify-between gap-6 overflow-hidden rounded-3xl bg-brand p-6 text-white lg:row-span-2 lg:p-8">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/mahasiswa-kampus.jpg"
              alt=""
              aria-hidden="true"
              className="absolute inset-0 size-full object-cover object-center"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-brand via-brand/90 to-brand/50"
            />
            <div className="relative">
              <p className="font-[family-name:var(--font-mono)] text-[10px] font-medium uppercase tracking-[0.18em] text-white/75">
                Katalog kampus
              </p>
              <h1 className="mt-2 max-w-md font-[family-name:var(--font-display)] text-3xl font-semibold leading-[1.05] tracking-tight text-white sm:text-4xl">
                Barang bekas mahasiswa
              </h1>
              <p className="mt-3 max-w-sm text-sm text-white/85">
                Barang bekas layak pakai, harga sesama mahasiswa. Nego
                langsung, COD di kampus.
              </p>
            </div>
            <Link
              href="/produk/baru"
              className="relative inline-flex w-fit items-center gap-2 rounded-full bg-surface px-4 py-2.5 text-sm font-semibold text-brand transition hover:bg-cream"
            >
              <Plus className="size-4" />
              Pasang barang
            </Link>
          </section>

          <div className="flex min-h-28 flex-col justify-between rounded-3xl bg-cream p-4 lg:p-5">
            <p className="text-xs font-medium text-muted-strong">Siap COD</p>
            <p className="font-[family-name:var(--font-display)] text-2xl font-semibold tabular-nums text-ink">
              {availableCount}
            </p>
          </div>

          <div className="flex min-h-28 flex-col justify-between rounded-3xl bg-cream p-4 lg:p-5">
            <p className="text-xs font-medium text-muted-strong">Kampus UG</p>
            <p className="font-[family-name:var(--font-display)] text-2xl font-semibold tabular-nums text-ink">
              {campusCount}
            </p>
          </div>

          {latestProduct ? (
            <Link
              href={`/produk/${latestProduct.id}`}
              className="group col-span-2 flex min-h-28 items-center gap-3 rounded-3xl bg-cream p-4 transition hover:bg-brand-soft lg:p-5"
            >
              <div className="size-16 shrink-0 overflow-hidden rounded-xl bg-paper-deep lg:size-20">
                {latestProduct.images[0]?.url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={latestProduct.images[0].url}
                    alt={latestProduct.title}
                    className="size-full object-cover"
                  />
                ) : null}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-medium text-muted-strong">Barang terbaru</p>
                <p className="mt-0.5 line-clamp-2 text-sm font-semibold leading-snug text-ink transition-colors group-hover:text-brand">
                  {latestProduct.title}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-muted-strong">
                  {latestProduct.campus.name}
                </p>
              </div>
              <p className="shrink-0 self-center text-right font-[family-name:var(--font-display)] text-base font-semibold tabular-nums text-ink sm:text-lg lg:text-xl">
                {formatRupiah(latestProduct.price)}
              </p>
            </Link>
          ) : (
            <div className="col-span-2 flex min-h-28 flex-col justify-between gap-3 rounded-3xl bg-cream p-4 lg:p-5">
              <p className="text-xs font-medium text-muted-strong">Barang terbaru</p>
              <p className="font-[family-name:var(--font-display)] text-2xl font-semibold text-ink">
                Belum ada
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Category pills */}
      <nav
        className="mx-auto max-w-7xl px-4 pt-4 sm:px-6"
        aria-label="Kategori produk"
      >
        <div className="hide-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 py-1">
          <Link
            href={buildQuery({ kategori: undefined, page: 1 })}
            className={`inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-full px-4 text-[12.5px] font-medium transition ${
              !kategori
                ? "bg-brand text-white shadow-sm"
                : "border border-line bg-surface text-muted-strong hover:border-brand/30 hover:text-brand"
            }`}
          >
            Semua Kategori
          </Link>
          {CATEGORIES.map((category) => {
            const active = kategori === category.slug;
            return (
              <Link
                key={category.slug}
                href={buildQuery({ kategori: category.slug, page: 1 })}
                className={`inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-full px-4 text-[12.5px] font-medium transition ${
                  active
                    ? "bg-brand text-white shadow-sm"
                    : "border border-line bg-surface text-muted-strong hover:border-brand/30 hover:text-brand"
                }`}
              >
                {category.name}
              </Link>
            );
          })}
        </div>
      </nav>

      <div className="mx-auto max-w-7xl px-4 pb-10 pt-3 sm:px-6">
        <div className="grid gap-5 lg:grid-cols-[248px_minmax(0,1fr)]">
          <SidebarFilter values={filterValues} />

          <section className="min-w-0">
            {/* Results + controls */}
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                <div>
                  <p className="text-sm font-semibold text-ink">
                    {total > 0 ? `${total} barang ditemukan` : "Tidak ada barang"}
                    {q ? (
                      <span className="font-normal text-muted-strong"> untuk “{q}”</span>
                    ) : null}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-strong">
                    {availableCount} siap COD · {campusCount} kampus UG · Rata-rata{" "}
                    {averagePrice > 0 ? formatRupiah(averagePrice) : "-"}
                  </p>
                </div>

                <form action="/" className="flex items-center">
                  {q ? <input type="hidden" name="q" value={q} /> : null}
                  {kategori ? <input type="hidden" name="kategori" value={kategori} /> : null}
                  {kampus ? <input type="hidden" name="kampus" value={kampus} /> : null}
                  {status !== "AVAILABLE" ? (
                    <input type="hidden" name="status" value={status} />
                  ) : null}
                  {condition ? (
                    <input type="hidden" name="condition" value={condition} />
                  ) : null}
                  {priceMin ? <input type="hidden" name="priceMin" value={priceMin} /> : null}
                  {priceMax ? <input type="hidden" name="priceMax" value={priceMax} /> : null}
                  <SortSelect defaultValue={sort} />
                </form>
              </div>

              {/* Status tabs */}
              <div className="flex flex-wrap gap-1.5">
                {statusTabs.map((tab) => (
                  <Link
                    key={tab.key}
                    href={buildQuery({ status: tab.key, page: 1 })}
                    className={`inline-flex min-h-11 items-center rounded-full px-3 text-[11.5px] font-medium transition lg:min-h-0 lg:py-1.5 ${
                      status === tab.key
                        ? "bg-brand text-white shadow-sm"
                        : "text-muted-strong hover:bg-[var(--color-cream)] hover:text-ink"
                    }`}
                  >
                    {tab.label}
                  </Link>
                ))}
                {activeFilters.length > 0 || sort !== "terbaru" || status !== "AVAILABLE" ? (
                  <Link
                    href="/"
                    className="inline-flex min-h-11 items-center rounded-full px-3 text-[11.5px] font-medium text-muted-strong underline-offset-2 transition hover:text-brand hover:underline lg:min-h-0 lg:py-1.5"
                  >
                    Reset semua
                  </Link>
                ) : null}
              </div>

              {activeFilters.length > 0 ? (
                <div className="flex flex-wrap items-center gap-1.5" aria-label="Filter aktif">
                  {activeFilters.map((filter) => (
                    <Link
                      key={filter.key}
                      href={filter.href}
                      aria-label={`Hapus filter ${filter.label}`}
                      className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-brand-soft px-3 text-[11.5px] font-medium text-brand-dark transition hover:bg-brand-tint lg:min-h-0 lg:py-1.5"
                    >
                      {filter.label}
                      <X className="size-3" />
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>

            {products.length > 0 ? (
              <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-3">
                {products.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    isLoggedIn={Boolean(viewer)}
                    inWishlist={wishlisted.has(product.id)}
                    priority={index < 3}
                  />
                ))}
              </div>
            ) : (
              <div className="mt-4">
                <EmptyState
                  icon={<Search className="size-5" />}
                  title="Barang belum ketemu"
                  description="Coba kata kunci lain, ganti kampus, atau pasang barangmu sendiri."
                  action={{ href: "/produk/baru", label: "Jual barang" }}
                />
              </div>
            )}

            {totalPages > 1 ? (
              <nav aria-label="Navigasi halaman" className="mt-8 flex items-center justify-center gap-2">
                {page > 1 ? (
                  <Link
                    href={buildQuery({ page: 1 })}
                    aria-label="Halaman pertama"
                    className="inline-flex size-11 items-center justify-center rounded-full border border-line bg-surface text-ink transition hover:border-brand/30 hover:text-brand"
                  >
                    <ChevronsLeft className="size-4" />
                  </Link>
                ) : (
                  <span
                    aria-hidden="true"
                    className="inline-flex size-11 items-center justify-center rounded-full border border-line text-muted-strong opacity-40"
                  >
                    <ChevronsLeft className="size-4" />
                  </span>
                )}
                {page > 1 ? (
                  <Link
                    href={buildQuery({ page: page - 1 })}
                    aria-label="Halaman sebelumnya"
                    className="inline-flex size-11 items-center justify-center rounded-full border border-line bg-surface text-ink transition hover:border-brand/30 hover:text-brand"
                  >
                    <ChevronLeft className="size-4" />
                  </Link>
                ) : (
                  <span
                    aria-hidden="true"
                    className="inline-flex size-11 items-center justify-center rounded-full border border-line text-muted-strong opacity-40"
                  >
                    <ChevronLeft className="size-4" />
                  </span>
                )}
                <span className="min-w-14 text-center text-xs text-muted-strong">
                  {page} / {totalPages}
                </span>
                {page < totalPages ? (
                  <Link
                    href={buildQuery({ page: page + 1 })}
                    aria-label="Halaman berikutnya"
                    className="inline-flex size-11 items-center justify-center rounded-full border border-line bg-surface text-ink transition hover:border-brand/30 hover:text-brand"
                  >
                    <ChevronRight className="size-4" />
                  </Link>
                ) : (
                  <span
                    aria-hidden="true"
                    className="inline-flex size-11 items-center justify-center rounded-full border border-line text-muted-strong opacity-40"
                  >
                    <ChevronRight className="size-4" />
                  </span>
                )}
                {page < totalPages ? (
                  <Link
                    href={buildQuery({ page: totalPages })}
                    aria-label="Halaman terakhir"
                    className="inline-flex size-11 items-center justify-center rounded-full border border-line bg-surface text-ink transition hover:border-brand/30 hover:text-brand"
                  >
                    <ChevronsRight className="size-4" />
                  </Link>
                ) : (
                  <span
                    aria-hidden="true"
                    className="inline-flex size-11 items-center justify-center rounded-full border border-line text-muted-strong opacity-40"
                  >
                    <ChevronsRight className="size-4" />
                  </span>
                )}
              </nav>
            ) : null}
          </section>
        </div>
      </div>
    </div>
  );
}

export default async function CatalogPage({ searchParams, params }: PageProps<"/">) {
  return (
    <Suspense fallback={<div className="py-20 text-center text-muted-strong">Memuat…</div>}>
      <CatalogContent searchParams={searchParams} params={params} />
    </Suspense>
  );
}
