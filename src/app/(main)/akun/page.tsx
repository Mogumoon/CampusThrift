import type { Metadata } from "next";
import { IdCard, Mail, ShieldCheck, UserX } from "lucide-react";

import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { firstParam } from "@/lib/utils";
import { unblockUserAction } from "@/server/actions/trust";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { ProfileForm } from "@/components/akun/profile-form";
import { StatusBanner } from "@/components/ui/status-banner";

export const metadata: Metadata = { title: "Profil" };

export default async function AccountPage({ searchParams }: PageProps<"/akun">) {
  const sessionUser = await requireUser();
  const params = await searchParams;
  const blokir = firstParam(params.blokir);
  const saved = firstParam(params.saved);
  const error = firstParam(params.error);

  const [user, campuses, productCount, wishlistCount, blocks] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { id: sessionUser.id } }),
    prisma.campus.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.product.count({ where: { sellerId: sessionUser.id, isActive: true } }),
    prisma.wishlist.count({ where: { userId: sessionUser.id } }),
    prisma.userBlock.findMany({
      where: { blockerId: sessionUser.id },
      orderBy: { createdAt: "desc" },
      include: { blocked: { select: { id: true, name: true } } },
    }),
  ]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <p className="eyebrow">Akun</p>
      <h1 className="mt-1 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-ink">
        Profil saya
      </h1>
      <p className="mt-1 text-sm text-muted-strong">
        Kelola data akun, kontak, dan daftar pengguna yang kamu blokir.
      </p>

      {error ? (
        <StatusBanner tone="error" className="mt-4">
          {error}
        </StatusBanner>
      ) : null}
      {saved || blokir ? (
        <StatusBanner tone="success" className="mt-4">
          {saved ?? `${blokir} diblokir. Barangnya tidak muncul lagi untukmu.`}
        </StatusBanner>
      ) : null}

      <div className="mt-6 grid gap-5 lg:grid-cols-[0.85fr_1.15fr]">
        <aside className="space-y-4">
          <div className="card p-5">
            <div className="flex items-center gap-3">
              <Avatar name={user.name} size="lg" />
              <div className="min-w-0">
                <p className="truncate text-lg font-semibold text-ink">{user.name}</p>
                <div className="mt-1 flex flex-wrap gap-1">
                  <Badge className="chip chip-brand">{user.role === "ADMIN" ? "Admin" : "Mahasiswa"}</Badge>
                  <Badge className="chip chip-cream">NPM {user.npm}</Badge>
                </div>
              </div>
            </div>

            <div className="mt-4 space-y-2 border-t border-line pt-4 text-xs text-muted-strong">
              <p className="flex items-center gap-2">
                <Mail className="size-3.5" /> <span className="truncate">{user.email}</span>
              </p>
              <p className="flex items-center gap-2">
                <IdCard className="size-3.5" /> {user.fakultas} · {user.prodi}
              </p>
              <p className="flex items-center gap-2">
                <ShieldCheck className="size-3.5 shrink-0 text-emerald-600" /> Email terverifikasi
              </p>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <div className="rounded-lg bg-[var(--color-cream)] px-3 py-2">
                <p className="text-lg font-semibold text-ink">{productCount}</p>
                <p className="text-[10px] text-muted-strong">Barang aktif</p>
              </div>
              <div className="rounded-lg bg-[var(--color-cream)] px-3 py-2">
                <p className="text-lg font-semibold text-ink">{wishlistCount}</p>
                <p className="text-[10px] text-muted-strong">Wishlist</p>
              </div>
            </div>
          </div>

          <div className="card p-4 text-xs leading-relaxed text-muted-strong">
            <p className="font-semibold text-ink">Kenapa WhatsApp penting?</p>
            <p className="mt-1">
              Nomor hanya ditampilkan kepada lawan transaksi setelah tawaran diterima,
              supaya janjian COD lebih mudah.
            </p>
          </div>

          <div className="card p-4">
            <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
              <UserX className="size-4 text-rose-600" /> Daftar blokir
            </p>
            <p className="mt-1 text-[11px] text-muted-strong">
              Barang dari pengguna ini disembunyikan dan kalian tidak bisa menawar atau
              chat.
            </p>
            {blocks.length > 0 ? (
              <ul className="mt-3 divide-y divide-line">
                {blocks.map((block) => (
                  <li
                    key={block.id}
                    className="flex items-center justify-between gap-2 py-2"
                  >
                    <span className="truncate text-xs font-medium text-ink">
                      {block.blocked.name}
                    </span>
                    <form action={unblockUserAction}>
                      <input type="hidden" name="blockId" value={block.id} />
                      <button className="btn-ghost px-2.5 py-1 text-[11px]">
                        Buka blokir
                      </button>
                    </form>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-[11px] text-muted-strong">Belum ada pengguna diblokir.</p>
            )}
          </div>
        </aside>

        <section className="card p-5 sm:p-6">
          <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-ink">
            Data akademik & kontak
          </h2>
          <p className="mb-4 mt-1 text-xs text-muted-strong">
            Email dan NPM tidak dapat diubah karena sudah diverifikasi saat pendaftaran.
          </p>
          <ProfileForm
            campuses={campuses}
            initial={{
              name: user.name,
              whatsapp: user.whatsapp ?? "",
              campusId: user.campusId ?? "",
              fakultas: user.fakultas ?? "",
              prodi: user.prodi ?? "",
            }}
          />
        </section>
      </div>
    </div>
  );
}
