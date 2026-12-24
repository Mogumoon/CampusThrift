"use client";

import { useActionState, useState } from "react";
import { HandCoins, Send } from "lucide-react";

import { createOfferAction } from "@/server/actions/offer";
import { initialActionState } from "@/lib/action-state";
import { formatRupiah, parsePriceInput } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { StatusBanner } from "@/components/ui/status-banner";

export function OfferForm({
  productId,
  price,
}: {
  productId: string;
  price: number;
}) {
  const [state, formAction, pending] = useActionState(createOfferAction, initialActionState);
  const [amount, setAmount] = useState("");

  const numericAmount = parsePriceInput(amount);
  const suggestions = [
    Math.round((price * 0.95) / 500) * 500,
    Math.round((price * 0.9) / 500) * 500,
    Math.round((price * 0.85) / 500) * 500,
  ].filter((value, index, list) => value >= 1000 && list.indexOf(value) === index);

  return (
    <div className="rounded-xl border border-line bg-paper-deep/60 p-4">
      <div className="flex items-center gap-2">
        <HandCoins className="size-4 text-brand" />
        <p className="text-sm font-semibold text-ink">Ajukan tawaran</p>
      </div>
      <p className="mt-1 text-xs text-muted-strong">
        Harga penawaran {formatRupiah(price)}. Penjual bisa menerima, menolak, atau
        memberi harga balik.
      </p>

      <form action={formAction} className="mt-3 space-y-3">
        <input type="hidden" name="productId" value={productId} />

        {state.message ? <StatusBanner tone="error">{state.message}</StatusBanner> : null}

        <div>
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted-strong">
              Rp
            </span>
            <input
              name="amount"
              inputMode="numeric"
              className="field pl-10!"
              placeholder="Nominal tawaranmu"
              value={amount}
              onChange={(event) => setAmount(event.target.value.replace(/[^\d]/g, ""))}
              required
            />
          </div>
          {numericAmount > 0 ? (
            <p className="mt-1 text-xs font-medium text-brand">{formatRupiah(numericAmount)}</p>
          ) : null}
          {state.errors?.amount ? (
            <p className="mt-1 text-xs text-rose-600">{state.errors.amount[0]}</p>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              onClick={() => setAmount(String(suggestion))}
              className="rounded-full border border-brand/20 bg-surface px-2.5 py-1 text-[11px] font-semibold text-brand transition hover:bg-[var(--color-brand-soft)]"
            >
              {formatRupiah(suggestion)}
            </button>
          ))}
        </div>

        <textarea
          name="message"
          rows={2}
          className="field text-xs"
          placeholder="Pesan singkat (opsional), misal: bisa COD di Depok sore ini?"
        />
        {state.errors?.message ? (
          <p className="text-xs text-rose-600">{state.errors.message[0]}</p>
        ) : null}

        <Button type="submit" size="sm" className="w-full" disabled={pending}>
          <Send className="size-3.5" />
          {pending ? "Mengirim..." : "Kirim tawaran"}
        </Button>
      </form>
    </div>
  );
}
