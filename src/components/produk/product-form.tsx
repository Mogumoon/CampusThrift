"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { ArrowLeft, Check } from "lucide-react";

import { createProductAction, updateProductAction } from "@/server/actions/product";
import { initialActionState } from "@/lib/action-state";
import { PRODUCT_CONDITIONS } from "@/lib/constants";
import { formatRupiah, parsePriceInput } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { StatusBanner } from "@/components/ui/status-banner";
import { ImageUploader } from "@/components/produk/image-uploader";

type Option = { id: string; name: string };

export function ProductForm({
  categories,
  campuses,
  initial,
}: {
  categories: Option[];
  campuses: Option[];
  initial?: {
    id: string;
    title: string;
    description: string;
    price: number;
    categoryId: string;
    campusId: string;
    condition: string;
    images: string[];
  };
}) {
  const isEdit = Boolean(initial);
  const [state, formAction, pending] = useActionState(
    isEdit ? updateProductAction : createProductAction,
    initialActionState,
  );
  const [price, setPrice] = useState(initial?.price ? String(initial.price) : "");

  return (
    <form action={formAction} className="space-y-6">
      {initial ? <input type="hidden" name="productId" value={initial.id} /> : null}

      {state.message ? <StatusBanner tone="error">{state.message}</StatusBanner> : null}

      <section className="card p-5 sm:p-6">
        <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-ink">Foto barang</h2>
        <p className="mb-4 mt-1 text-sm text-muted-strong">
          Gunakan foto asli barangmu. Foto jelas membantu barang cepat laku.
        </p>
        <ImageUploader initialImages={initial?.images} error={state.errors?.images?.[0]} />
      </section>

      <section className="card space-y-5 p-5 sm:p-6">
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-xl font-semibold text-ink">Informasi barang</h2>
          <p className="mt-1 text-sm text-muted-strong">Detail yang jelas bikin calon pembeli percaya.</p>
        </div>

        <div>
          <label className="label" htmlFor="title">Judul barang</label>
          <input
            id="title"
            name="title"
            className="field"
            defaultValue={initial?.title}
            placeholder="Contoh: Diktat Struktur Data + catatan UAS"
            required
          />
          {state.errors?.title ? (
            <p className="mt-1 text-xs text-rose-600">{state.errors.title[0]}</p>
          ) : null}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="categoryId">Kategori</label>
            <select
              id="categoryId"
              name="categoryId"
              className="field"
              defaultValue={initial?.categoryId ?? ""}
              required
            >
              <option value="">Pilih kategori</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
            </select>
            {state.errors?.categoryId ? (
              <p className="mt-1 text-xs text-rose-600">{state.errors.categoryId[0]}</p>
            ) : null}
          </div>
          <div>
            <label className="label" htmlFor="condition">Kondisi</label>
            <select
              id="condition"
              name="condition"
              className="field"
              defaultValue={initial?.condition ?? "GOOD"}
              required
            >
              {PRODUCT_CONDITIONS.map((condition) => (
                <option key={condition.value} value={condition.value}>
                  {condition.label}
                </option>
              ))}
            </select>
            {state.errors?.condition ? (
              <p className="mt-1 text-xs text-rose-600">{state.errors.condition[0]}</p>
            ) : null}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="price">Harga (Rp)</label>
            <input
              id="price"
              name="price"
              inputMode="numeric"
              className="field"
              value={price}
              onChange={(event) => setPrice(event.target.value.replace(/[^\d]/g, ""))}
              placeholder="85000"
              required
            />
            <p className="mt-1 text-xs text-muted-strong">
              {price ? `Penawaran tampil: ${formatRupiah(parsePriceInput(price))}` : "Isi angka saja, tanpa titik."}
            </p>
            {state.errors?.price ? (
              <p className="mt-1 text-xs text-rose-600">{state.errors.price[0]}</p>
            ) : null}
          </div>
          <div>
            <label className="label" htmlFor="campusId">Lokasi COD</label>
            <select
              id="campusId"
              name="campusId"
              className="field"
              defaultValue={initial?.campusId ?? ""}
              required
            >
              <option value="">Pilih kampus</option>
              {campuses.map((campus) => (
                <option key={campus.id} value={campus.id}>{campus.name}</option>
              ))}
            </select>
            {state.errors?.campusId ? (
              <p className="mt-1 text-xs text-rose-600">{state.errors.campusId[0]}</p>
            ) : null}
          </div>
        </div>

        <div>
          <label className="label" htmlFor="description">Deskripsi</label>
          <textarea
            id="description"
            name="description"
            rows={6}
            className="field resize-y"
            defaultValue={initial?.description}
            placeholder="Ceritakan kondisi barang, kelengkapan, alasan dijual, dan detail COD."
            required
          />
          <div className="mt-1 flex items-center justify-between text-xs">
            {state.errors?.description ? (
              <p className="text-rose-600">{state.errors.description[0]}</p>
            ) : (
              <span className="text-muted-strong">Minimal 20 karakter.</span>
            )}
          </div>
        </div>
      </section>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link href={isEdit ? `/produk/${initial!.id}` : "/dashboard"} className="btn-ghost">
          <ArrowLeft className="size-4" /> Kembali
        </Link>
        <Button type="submit" disabled={pending} className="sm:min-w-44">
          <Check className="size-4" />
          {pending ? "Menyimpan..." : isEdit ? "Simpan perubahan" : "Pasang barang"}
        </Button>
      </div>
    </form>
  );
}
