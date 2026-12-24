"use client";

import { useActionState, useState } from "react";
import { ArrowLeftRight, X } from "lucide-react";

import { counterOfferAction } from "@/server/actions/offer";
import { initialActionState } from "@/lib/action-state";
import { formatRupiah, parsePriceInput } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export function CounterOfferForm({
  offerId,
  currentAmount,
  price,
}: {
  offerId: string;
  currentAmount: number;
  price: number;
}) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(counterOfferAction, initialActionState);
  const [amount, setAmount] = useState("");

  const suggestions = [
    Math.round((price * 0.95) / 500) * 500,
    Math.round((price * 0.9) / 500) * 500,
    Math.round(((currentAmount + price) / 2) / 500) * 500,
  ].filter((value, index, list) => value >= 1000 && list.indexOf(value) === index);

  return (
    <>
      {open ? null : (
        <Button
          type="button"
          variant="secondary"
          size="sm"
          className="w-full"
          onClick={() => setOpen(true)}
        >
          <ArrowLeftRight className="size-3.5" /> Ajukan harga balik
        </Button>
      )}

      {/* Form tetap dirender (disembunyikan) agar tetap bisa dipakai tanpa JS. */}
      <form
        action={formAction}
        className={`space-y-2 rounded-lg border border-line bg-[var(--color-cream)/0.6] p-3 ${open ? "" : "hidden"}`}
      >
      <input type="hidden" name="offerId" value={offerId} />
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-ink">Harga balik</p>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="flex size-6 items-center justify-center rounded-full text-muted-strong hover:bg-[var(--color-cream)]"
          aria-label="Tutup form counter"
        >
          <X className="size-3.5" />
        </button>
      </div>

      {state.message ? (
        <p className="rounded-lg bg-rose-50 px-2 py-1.5 text-[11px] text-rose-700">{state.message}</p>
      ) : null}

      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted-strong">
          Rp
        </span>
        <input
          name="amount"
          inputMode="numeric"
          className="field py-2 pl-9 text-sm"
          placeholder={String(price)}
          value={amount}
          onChange={(event) => setAmount(event.target.value.replace(/[^\d]/g, ""))}
          required
        />
      </div>
      {parsePriceInput(amount) > 0 ? (
        <p className="text-[11px] font-medium text-brand">{formatRupiah(parsePriceInput(amount))}</p>
      ) : null}
      {state.errors?.amount ? (
        <p className="text-[11px] text-rose-600">{state.errors.amount[0]}</p>
      ) : null}

      <div className="flex flex-wrap gap-1">
        {suggestions.map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            onClick={() => setAmount(String(suggestion))}
            className="rounded-full border border-line bg-surface px-2 py-0.5 text-[10px] font-semibold text-brand"
          >
            {formatRupiah(suggestion)}
          </button>
        ))}
      </div>

      <textarea
        name="message"
        rows={2}
        className="field py-2 text-xs"
        placeholder="Alasan atau pesan singkat (opsional)"
      />
      {state.errors?.message ? (
        <p className="text-[11px] text-rose-600">{state.errors.message[0]}</p>
      ) : null}

      <Button type="submit" size="sm" className="w-full" disabled={pending}>
        {pending ? "Mengirim..." : "Kirim harga balik"}
      </Button>
    </form>
    </>
  );
}
