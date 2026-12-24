import type { Metadata } from "next";
import {
  Bell,
  BellRing,
  CheckCheck,
  CheckCircle2,
  HandCoins,
  PackageCheck,
  Trash2,
  XCircle,
} from "lucide-react";

import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { timeAgo } from "@/lib/utils";
import {
  deleteNotificationAction,
  markAllNotificationsReadAction,
  markNotificationReadAction,
} from "@/server/actions/notification";
import { EmptyState } from "@/components/ui/empty-state";

export const metadata: Metadata = { title: "Notifikasi" };

const iconByType = {
  OFFER_RECEIVED: HandCoins,
  OFFER_ACCEPTED: CheckCircle2,
  OFFER_REJECTED: XCircle,
  OFFER_COUNTERED: BellRing,
  PRODUCT_BOOKED: PackageCheck,
  PRODUCT_SOLD: PackageCheck,
  SYSTEM: Bell,
};

export default async function NotificationsPage() {
  const user = await requireUser();

  const notifications = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  const unread = notifications.filter((item) => !item.isRead).length;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Kotak masuk</p>
          <h1 className="mt-1 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-ink">
            Notifikasi
          </h1>
          <p className="mt-1 text-sm text-muted-strong">
            {unread > 0 ? `${unread} notifikasi belum dibaca` : "Semua notifikasi sudah dibaca"}
          </p>
        </div>
        {unread > 0 ? (
          <form action={markAllNotificationsReadAction}>
            <button className="btn-secondary px-4 py-2 text-xs">
              <CheckCheck className="size-3.5" /> Tandai semua dibaca
            </button>
          </form>
        ) : null}
      </div>

      <div className="mt-6 space-y-2">
        {notifications.length > 0 ? (
          notifications.map((notification) => {
            const Icon = iconByType[notification.type] ?? Bell;
            return (
              <div
                key={notification.id}
                className={`card flex items-start gap-3 p-3.5 transition ${
                  notification.isRead
                    ? "opacity-70"
                    : "border-brand/25 bg-[var(--color-brand-soft)/0.2]"
                }`}
              >
                <span
                  className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${
                    notification.isRead
                      ? "bg-[var(--color-cream)] text-[var(--color-muted-strong)]"
                      : "bg-[var(--color-brand)] text-white"
                  }`}
                >
                  <Icon className="size-4" />
                </span>

                <div className="min-w-0 flex-1">
                  <form action={markNotificationReadAction}>
                    <input type="hidden" name="id" value={notification.id} />
                    <input type="hidden" name="href" value={notification.link ?? "/notifikasi"} />
                    <button type="submit" className="block w-full text-left">
                      <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                        {notification.title}
                        {!notification.isRead ? (
                          <span className="size-1.5 shrink-0 rounded-full bg-[var(--color-brand)]" />
                        ) : null}
                      </p>
                      {notification.body ? (
                        <p className="mt-0.5 text-xs leading-relaxed text-muted-strong">{notification.body}</p>
                      ) : null}
                      <p className="mt-1 text-[10px] font-medium text-brand">
                        {timeAgo(notification.createdAt)} · buka
                      </p>
                    </button>
                  </form>
                </div>

                <form action={deleteNotificationAction}>
                  <input type="hidden" name="id" value={notification.id} />
                  <button
                    className="flex size-8 items-center justify-center rounded-full text-muted-strong transition hover:bg-rose-50 hover:text-rose-600"
                    aria-label="Hapus notifikasi"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </form>
              </div>
            );
          })
        ) : (
          <EmptyState
            icon={<Bell className="size-6" />}
            title="Belum ada notifikasi"
            description="Update tawaran, booking, dan status barangmu akan muncul di sini."
            action={{ href: "/", label: "Jelajahi katalog" }}
          />
        )}
      </div>
    </div>
  );
}
