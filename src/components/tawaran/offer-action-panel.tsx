import { Check, MessageSquareOff, X } from "lucide-react";

import {
  acceptOfferAction,
  cancelOfferAction,
  rejectOfferAction,
} from "@/server/actions/offer";
import { expiresIn, formatDateTime, formatRupiah } from "@/lib/utils";
import { CounterOfferForm } from "@/components/tawaran/counter-offer-form";

export function OfferActionPanel({
  offerId,
  amount,
  price,
  status,
  proposedById,
  viewerId,
  redirectTo,
  expiresAt,
}: {
  offerId: string;
  amount: number;
  price: number;
  status: string;
  proposedById: string;
  viewerId: string;
  redirectTo: string;
  expiresAt: Date;
}) {
  const isProposer = proposedById === viewerId;

  if (status !== "PENDING") {
    return (
      <div className="rounded-lg border border-line bg-[var(--color-cream)/0.6] px-3 py-3 text-xs text-muted-strong">
        <p className="flex items-center gap-1.5 font-semibold text-ink">
          <MessageSquareOff className="size-3.5" /> Negosiasi tidak aktif
        </p>
        <p className="mt-1">
          Status terakhir sudah final. Kamu tetap bisa berdiskusi lewat chat di bawah.
        </p>
      </div>
    );
  }

  if (isProposer) {
    return (
      <div className="space-y-2">
        <p className="rounded-lg bg-[var(--color-warning-soft)] px-3 py-2 text-xs text-[var(--color-warning-text)] ring-1 ring-[var(--color-warning)/0.2]">
          Kamu mengajukan {formatRupiah(amount)}. Menunggu respons pihak lain.
          <span className="mt-0.5 block text-[10px] opacity-80">
            Berlaku {expiresIn(expiresAt)}.
          </span>
        </p>
        <form action={cancelOfferAction}>
          <input type="hidden" name="offerId" value={offerId} />
          <input type="hidden" name="redirectTo" value={redirectTo} />
          <button className="btn-secondary w-full px-3 py-2 text-xs">Batalkan tawaran</button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <p className="text-xs text-muted-strong">
        Tawaran aktif: <strong className="text-ink">{formatRupiah(amount)}</strong>
      </p>
      <p className="flex items-center gap-1.5 text-[10px] text-muted-strong">
        <span className="font-medium text-[var(--color-warning-text)]">Berlaku {expiresIn(expiresAt)}</span>
        <span>· sampai {formatDateTime(expiresAt)}</span>
      </p>
      <form action={acceptOfferAction}>
        <input type="hidden" name="offerId" value={offerId} />
        <input type="hidden" name="redirectTo" value={redirectTo} />
        <button className="btn-primary w-full px-3 py-2 text-xs">
          <Check className="size-3.5" /> Terima {formatRupiah(amount)}
        </button>
      </form>
      <form action={rejectOfferAction}>
        <input type="hidden" name="offerId" value={offerId} />
        <input type="hidden" name="redirectTo" value={redirectTo} />
        <button className="btn-danger w-full px-3 py-2 text-xs">
          <X className="size-3.5" /> Tolak tawaran
        </button>
      </form>
      <CounterOfferForm offerId={offerId} currentAmount={amount} price={price} />
    </div>
  );
}
