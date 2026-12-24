"use client";

export function SortSelect({ defaultValue }: { defaultValue: string }) {
  return (
    <select
      name="sort"
      defaultValue={defaultValue}
      aria-label="Urutkan"
      onChange={(event) => event.currentTarget.form?.requestSubmit()}
      className="h-11 rounded-xl border border-line bg-surface px-3.5 text-xs font-medium text-ink outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/15 sm:h-9"
    >
      <option value="terbaru">Terbaru</option>
      <option value="termurah">Harga Terendah</option>
      <option value="termahal">Harga Tertinggi</option>
    </select>
  );
}
