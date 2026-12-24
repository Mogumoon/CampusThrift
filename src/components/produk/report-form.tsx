"use client";

import { useActionState } from "react";

import { reportProductAction } from "@/server/actions/trust";
import { initialActionState } from "@/lib/action-state";
import { Button } from "@/components/ui/button";

const REASONS = [
  "Penipuan atau barang palsu",
  "Tidak sesuai deskripsi",
  "Barang terlarang",
  "Spam atau iklan",
  "Lainnya",
];

export function ReportForm({ productId }: { productId: string }) {
  const [state, formAction, pending] = useActionState(
    reportProductAction,
    initialActionState,
  );

  return (
    <details className="w-full rounded-lg border border-line bg-surface px-3 py-2">
      <summary className="cursor-pointer text-[11px] font-medium text-muted-strong">
        Laporkan barang
      </summary>

      <form action={formAction} className="mt-3 space-y-2">
        <input type="hidden" name="productId" value={productId} />
        <select name="reason" className="field text-xs" defaultValue="" required>
          <option value="" disabled>
            Pilih alasan
          </option>
          {REASONS.map((reason) => (
            <option key={reason} value={reason}>
              {reason}
            </option>
          ))}
        </select>
        {state.errors?.reason ? (
          <p className="text-[11px] text-rose-600">{state.errors.reason[0]}</p>
        ) : null}

        <textarea
          name="note"
          rows={2}
          maxLength={500}
          className="field text-xs"
          placeholder="Catatan tambahan (opsional)"
        />
        {state.errors?.note ? (
          <p className="text-[11px] text-rose-600">{state.errors.note[0]}</p>
        ) : null}

        <Button type="submit" size="sm" disabled={pending}>
          {pending ? "Mengirim..." : "Kirim laporan"}
        </Button>

        {state.message ? (
          <p
            className={`text-[11px] ${
              state.status === "success" ? "text-emerald-700" : "text-rose-600"
            }`}
          >
            {state.message}
          </p>
        ) : null}
      </form>
    </details>
  );
}
