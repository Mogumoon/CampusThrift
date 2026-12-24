import type { Metadata } from "next";
import Link from "next/link";
import {
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Flag,
  HandCoins,
  Package,
  Pencil,
  Trash2,
  Users,
} from "lucide-react";

import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { STATUS_LABEL, STATUS_STYLE } from "@/lib/constants";
import { firstParam, formatDate, formatRupiah } from "@/lib/utils";
import {
  adminDeleteProductAction,
  adminDeleteUserAction,
  adminResolveReportAction,
  adminToggleProductAction,
  deleteCategoryAction,
  toggleUserRoleAction,
} from "@/server/actions/admin";
import { CategoryForm } from "@/components/admin/category-form";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { Badge } from "@/components/ui/badge";
import { StatusBanner } from "@/components/ui/status-banner";

export const metadata: Metadata = { title: "Panel Admin" };

const tabs = [
  { key: "ringkasan", label: "Ringkasan" },
  { key: "produk", label: "Produk" },
  { key: "pengguna", label: "Pengguna" },
  { key: "laporan", label: "Laporan" },
  { key: "kategori", label: "Kategori" },
];

export default async function AdminPage({ searchParams }: PageProps<"/admin">) {
  const admin = await requireAdmin();
  const params = await searchParams;
  const tabParam = firstParam(params.tab as string | string[] | undefined) ?? "ringkasan";
  const tab = tabs.some((item) => item.key === tabParam) ? tabParam : "ringkasan";
  const error = firstParam(params.error as string | string[] | undefined);
  const saved = firstParam(params.saved as string | string[] | undefined);

  const [userCount, productCount, offerCount, categoryCount] = await Promise.all([
    prisma.user.count(),
    prisma.product.count(),
    prisma.offer.count(),
    prisma.category.count(),
  ]);

  const [products, users, categories, reports] = await Promise.all([
    tab === "produk" || tab === "ringkasan"
      ? prisma.product.findMany({
          orderBy: { createdAt: "desc" },
          take: 100,
          include: {
            images: { orderBy: { sortOrder: "asc" }, take: 1 },
            seller: { select: { name: true } },
            category: { select: { name: true } },
            _count: { select: { offers: true } },
          },
        })
      : Promise.resolve([]),
    tab === "pengguna" || tab === "ringkasan"
      ? prisma.user.findMany({
          orderBy: { createdAt: "desc" },
          take: 40,
          include: {
            campus: { select: { name: true } },
            _count: { select: { products: true, offers: true } },
          },
        })
      : Promise.resolve([]),
    tab === "kategori" || tab === "ringkasan"
      ? prisma.category.findMany({
          orderBy: { name: "asc" },
          include: { _count: { select: { products: true } } },
        })
      : Promise.resolve([]),
    tab === "laporan"
      ? prisma.productReport.findMany({
          where: { resolvedAt: null },
          orderBy: { createdAt: "desc" },
          take: 40,
          include: {
            product: { select: { id: true, title: true, isActive: true } },
            reporter: { select: { name: true } },
          },
        })
      : Promise.resolve([]),
  ]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div>
        <p className="eyebrow">Administrator</p>
        <h1 className="mt-1 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-ink">
          Panel admin
        </h1>
        <p className="mt-1 text-sm text-muted-strong">
          Moderasi barang, kelola pengguna, dan atur kategori marketplace.
        </p>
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

      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          { label: "Mahasiswa", value: userCount, icon: Users },
          { label: "Produk", value: productCount, icon: Package },
          { label: "Tawaran", value: offerCount, icon: HandCoins },
          { label: "Kategori", value: categoryCount, icon: BookOpen },
        ].map((stat) => (
          <div key={stat.label} className="card p-4">
            <span className="flex size-8 items-center justify-center rounded-full bg-[var(--color-brand-soft)] text-brand">
              <stat.icon className="size-4" />
            </span>
            <p className="mt-3 text-xl font-semibold tracking-tight text-ink">{stat.value}</p>
            <p className="text-[11px] text-muted-strong">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="hide-scrollbar mt-6 flex gap-2 overflow-x-auto">
        {tabs.map((item) => (
          <Link
            key={item.key}
            href={`/admin?tab=${item.key}`}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
              tab === item.key ? "bg-brand text-white" : "bg-surface text-ink ring-1 ring-line"
            }`}
          >
            {item.label}
          </Link>
        ))}
      </div>

      {(tab === "ringkasan" || tab === "produk") && (
        <section className="card mt-4 overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="text-sm font-semibold text-ink">Produk terbaru</h2>
            <span className="text-[11px] text-muted-strong">{products.length} ditampilkan</span>
          </div>
          <ul className="divide-y divide-line">
            {products.map((product) => (
              <li key={product.id} className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:p-4">
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="size-12 shrink-0 overflow-hidden rounded-lg border border-line bg-paper-deep">
                    {product.images[0]?.url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={product.images[0].url} alt="" className="size-full object-cover" />
                    ) : null}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">{product.title}</p>
                    <p className="truncate text-[11px] text-muted-strong">
                      {product.seller.name} · {product.category.name} · {formatRupiah(product.price)} ·{" "}
                      {product._count.offers} tawaran
                    </p>
                    {!product.isActive ? (
                      <Badge className="mt-1 chip chip-brand-muted">Disembunyikan</Badge>
                    ) : null}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge className={STATUS_STYLE[product.status]}>
                    {STATUS_LABEL[product.status]}
                  </Badge>
                  <Link
                    href={`/produk/${product.id}/edit`}
                    className="btn-ghost px-2.5 py-1.5 text-[11px]"
                  >
                    <Pencil className="size-3" /> Edit
                  </Link>
                  <form action={adminToggleProductAction}>
                    <input type="hidden" name="productId" value={product.id} />
                    <button className="btn-ghost px-2.5 py-1.5 text-[11px]">
                      {product.isActive ? (
                        <><EyeOff className="size-3" /> Sembunyikan</>
                      ) : (
                        <><Eye className="size-3" /> Tampilkan</>
                      )}
                    </button>
                  </form>
                  <form action={adminDeleteProductAction}>
                    <input type="hidden" name="productId" value={product.id} />
                    <ConfirmButton
                      title="Hapus produk permanen?"
                      confirmLabel="Hapus permanen"
                      message={`"${product.title}" akan dihapus permanen. Semua tawaran dan chat terkait ikut terhapus.`}
                      className="btn-ghost px-2.5 py-1.5 text-[11px] text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="size-3" /> Hapus
                    </ConfirmButton>
                  </form>
                </div>
              </li>
            ))}
            {products.length === 0 ? (
              <li className="px-4 py-10 text-center text-xs text-muted-strong">Belum ada produk.</li>
            ) : null}
          </ul>
        </section>
      )}

      {(tab === "ringkasan" || tab === "pengguna") && (
        <section className="card mt-4 overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="text-sm font-semibold text-ink">Pengguna</h2>
            <span className="text-[11px] text-muted-strong">Role bisa diubah oleh admin</span>
          </div>
          <ul className="divide-y divide-line">
            {users.map((user) => (
              <li key={user.id} className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:p-4">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink">
                    {user.name}{" "}
                    <span className="font-normal text-muted-strong">· {user.npm}</span>
                  </p>
                  <p className="truncate text-[11px] text-muted-strong">
                    {user.email} · {user.campus?.name ?? "-"} · {user._count.products} produk ·{" "}
                    {user._count.offers} tawaran
                  </p>
                  <p className="text-[10px] text-muted-strong">Gabung {formatDate(user.createdAt)}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={user.role === "ADMIN" ? "chip chip-cream" : "chip chip-brand"}>
                    {user.role}
                  </Badge>
                  <form action={toggleUserRoleAction}>
                    <input type="hidden" name="userId" value={user.id} />
                    <button className="btn-secondary px-3 py-1.5 text-[11px]">
                      {user.role === "ADMIN" ? "Jadikan mahasiswa" : "Jadikan admin"}
                    </button>
                  </form>
                  {user.id === admin.id ? null : (
                    <form action={adminDeleteUserAction}>
                      <input type="hidden" name="userId" value={user.id} />
                      <ConfirmButton
                        title="Hapus akun permanen?"
                        confirmLabel="Hapus akun"
                        message={`Akun "${user.name}" akan dihapus permanen beserta semua produk, tawaran, dan chat terkait.`}
                        className="btn-ghost px-2.5 py-1.5 text-[11px] text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="size-3" /> Hapus akun
                      </ConfirmButton>
                    </form>
                  )}
                </div>
              </li>
            ))}
            {users.length === 0 ? (
              <li className="px-4 py-10 text-center text-xs text-muted-strong">Belum ada pengguna.</li>
            ) : null}
          </ul>
        </section>
      )}

      {tab === "laporan" ? (
        <section className="card mt-4 overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="flex items-center gap-1.5 text-sm font-semibold text-ink">
              <Flag className="size-3.5 text-rose-600" /> Laporan barang
            </h2>
            <span className="text-[11px] text-muted-strong">{reports.length} belum ditangani</span>
          </div>
          <ul className="divide-y divide-line">
            {reports.map((report) => (
              <li
                key={report.id}
                className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:p-4"
              >
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/produk/${report.product.id}`}
                    className="truncate text-sm font-semibold text-ink hover:text-brand"
                  >
                    {report.product.title}
                  </Link>
                  <p className="truncate text-[11px] text-muted-strong">
                    {report.reason} · dilaporkan {report.reporter.name} ·{" "}
                    {formatDate(report.createdAt)}
                    {!report.product.isActive ? " · sedang disembunyikan" : ""}
                  </p>
                  {report.note ? (
                    <p className="mt-1 text-xs text-ink/75">{report.note}</p>
                  ) : null}
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <form action={adminToggleProductAction}>
                    <input type="hidden" name="productId" value={report.product.id} />
                    <button className="btn-ghost px-2.5 py-1.5 text-[11px]">
                      {report.product.isActive ? (
                        <><EyeOff className="size-3" /> Sembunyikan</>
                      ) : (
                        <><Eye className="size-3" /> Tampilkan</>
                      )}
                    </button>
                  </form>
                  <form action={adminDeleteProductAction}>
                    <input type="hidden" name="productId" value={report.product.id} />
                    <ConfirmButton
                      title="Hapus produk dilaporkan?"
                      confirmLabel="Hapus permanen"
                      message={`"${report.product.title}" akan dihapus permanen. Semua tawaran dan chat terkait ikut terhapus.`}
                      className="btn-ghost px-2.5 py-1.5 text-[11px] text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="size-3" /> Hapus
                    </ConfirmButton>
                  </form>
                  <form action={adminResolveReportAction}>
                    <input type="hidden" name="reportId" value={report.id} />
                    <button className="btn-secondary px-3 py-1.5 text-[11px]">Selesai</button>
                  </form>
                </div>
              </li>
            ))}
            {reports.length === 0 ? (
              <li className="px-4 py-10 text-center text-xs text-muted-strong">
                Tidak ada laporan baru.
              </li>
            ) : null}
          </ul>
        </section>
      ) : null}

      {(tab === "ringkasan" || tab === "kategori") && (
        <section className="card mt-4 p-4 sm:p-5">
          <h2 className="text-sm font-semibold text-ink">Kategori</h2>
          <p className="mb-3 text-[11px] text-muted-strong">
            Kategori dipakai sebagai filter katalog dan pilihan saat memasang barang.
          </p>
          <CategoryForm />
          <ul className="mt-4 divide-y divide-line">
            {categories.map((category) => (
              <li key={category.id} className="flex items-center justify-between gap-3 py-2.5">
                <div>
                  <p className="text-sm font-medium text-ink">{category.name}</p>
                  <p className="text-[11px] text-muted-strong">
                    {category._count.products} produk · /{category.slug}
                  </p>
                </div>
                <form action={deleteCategoryAction}>
                  <input type="hidden" name="id" value={category.id} />
                  <ConfirmButton
                    title="Hapus kategori?"
                    confirmLabel="Hapus kategori"
                    message={`Kategori "${category.name}" akan dihapus. Kategori yang masih dipakai produk akan ditolak.`}
                    className="btn-ghost px-2.5 py-1.5 text-[11px] text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="size-3" /> Hapus
                  </ConfirmButton>
                </form>
              </li>
            ))}
          </ul>
        </section>
      )}

      {tab === "ringkasan" ? (
        <p className="mt-4 flex items-center gap-1.5 text-[11px] text-muted-strong">
          <CheckCircle2 className="size-3.5 text-emerald-600" /> Gunakan tab di atas untuk
          mengelola data secara lengkap.
        </p>
      ) : null}
    </div>
  );
}
