"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Filter, MapPin, X } from "lucide-react";
import { CAMPUSES, PRODUCT_CONDITIONS } from "@/lib/constants";
import { formatRupiah } from "@/lib/utils";

type FilterValues = {
  priceMin?: string;
  priceMax?: string;
  category?: string;
  condition?: string;
  campus?: string;
  q?: string;
  status?: string;
  sort?: string;
  page?: string;
};

interface SidebarFilterProps {
  values: FilterValues;
}

const MAX_PRICE = 1500000;

const PRICE_PRESETS = [
  { label: "< Rp50rb", priceMin: "", priceMax: "50000" },
  { label: "Rp50rb–150rb", priceMin: "50000", priceMax: "150000" },
  { label: "> Rp150rb", priceMin: "150000", priceMax: "" },
] as const;

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function FilterSection({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="p-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-ink">{title}</h3>
        {action}
      </div>
      {children}
    </section>
  );
}

function CheckRow({
  name,
  value,
  checked,
  label,
  icon,
  onChange,
}: {
  name: string;
  value: string;
  checked: boolean;
  label: string;
  icon?: React.ReactNode;
  onChange: (value: string) => void;
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg px-2 py-1.5 transition hover:bg-[var(--color-cream)] lg:min-h-0">
      <span className="relative grid size-4 shrink-0 place-items-center">
        <input
          type="radio"
          name={name}
          value={value}
          checked={checked}
          onChange={(e) => onChange(e.target.value)}
          className="peer size-4 appearance-none rounded border border-line bg-surface transition checked:border-brand checked:bg-brand"
        />
        <Check className="pointer-events-none absolute size-2.5 text-white opacity-0 peer-checked:opacity-100" />
      </span>
      {icon}
      <span className="truncate text-[13px] text-ink/80">{label}</span>
    </label>
  );
}

export function SidebarFilter({ values }: SidebarFilterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [localValues, setLocalValues] = useState<FilterValues>(values);
  const [dragY, setDragY] = useState(0);
  const dragStart = useRef<number | null>(null);
  const panelRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const isDirty =
    localValues.priceMin !== values.priceMin ||
    localValues.priceMax !== values.priceMax ||
    localValues.condition !== values.condition ||
    localValues.campus !== values.campus;

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    const trigger = triggerRef.current;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusable = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown);
    panelRef.current?.focus();
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      trigger?.focus();
    };
  }, [isOpen]);

  const minValue = clamp(Number(localValues.priceMin || 0), 0, MAX_PRICE);
  const maxValue = clamp(Number(localValues.priceMax || MAX_PRICE), 0, MAX_PRICE);
  const minPercent = (minValue / MAX_PRICE) * 100;
  const maxPercent = (maxValue / MAX_PRICE) * 100;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const params = new URLSearchParams();
    formData.forEach((value, key) => {
      if (value) params.set(key, String(value));
    });
    window.location.href = params.toString() ? `/?${params.toString()}` : "/";
  };

  const handleReset = () => {
    const params = new URLSearchParams();
    if (values.q) params.set("q", values.q);
    if (values.status && values.status !== "AVAILABLE")
      params.set("status", values.status);
    window.location.href = params.toString() ? `/?${params.toString()}` : "/";
  };

  const resetButton = (
    <button
      type="button"
      onClick={handleReset}
      disabled={!isDirty}
      className="inline-flex min-h-11 items-center text-[11px] font-medium text-muted-strong transition hover:text-brand disabled:opacity-40 lg:min-h-0"
    >
      Reset
    </button>
  );

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-controls="filter-panel"
        className="fixed bottom-24 right-4 z-50 flex size-12 items-center justify-center rounded-full bg-brand text-white shadow-lg transition hover:bg-brand-dark lg:hidden"
        aria-label={isOpen ? "Tutup filter" : "Buka filter"}
      >
        {isOpen ? <X className="size-5" /> : <Filter className="size-5" />}
      </button>

      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-sm lg:hidden"
          onClick={() => setIsOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        id="filter-panel"
        ref={panelRef}
        tabIndex={-1}
        style={dragY > 0 ? { transform: `translateY(${dragY}px)` } : undefined}
        className={`fixed inset-x-0 bottom-0 z-50 max-h-[85dvh] overflow-y-auto rounded-t-2xl bg-paper p-4 shadow-[var(--shadow-soft-lg)] focus:outline-none lg:static lg:z-0 lg:block lg:max-h-none lg:translate-y-0 lg:overflow-visible lg:rounded-none lg:bg-transparent lg:p-0 lg:shadow-none ${
          dragY > 0 ? "" : "transition-transform"
        } ${isOpen ? "translate-y-0" : "translate-y-full lg:translate-y-0"}`}
        role={isOpen ? "dialog" : "complementary"}
        aria-modal={isOpen ? true : undefined}
        aria-label="Filter barang"
      >
        <div
          className="-mx-4 -mt-4 flex touch-none select-none justify-center px-4 pb-3 pt-4 lg:hidden"
          onPointerDown={(event) => {
            if (event.pointerType === "mouse" && event.button !== 0) return;
            dragStart.current = event.clientY;
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={(event) => {
            if (dragStart.current === null) return;
            setDragY(Math.max(0, event.clientY - dragStart.current));
          }}
          onPointerUp={(event) => {
            if (dragStart.current === null) return;
            const delta = Math.max(0, event.clientY - dragStart.current);
            dragStart.current = null;
            setDragY(0);
            if (delta > 80) setIsOpen(false);
          }}
          onPointerCancel={() => {
            dragStart.current = null;
            setDragY(0);
          }}
        >
          <span className="h-1.5 w-10 rounded-full bg-line" aria-hidden="true" />
        </div>
        <form
          onSubmit={handleSubmit}
          className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface shadow-[var(--shadow-card)]"
        >
          {values.q && <input type="hidden" name="q" value={values.q} />}
          {values.status && values.status !== "AVAILABLE" && (
            <input type="hidden" name="status" value={values.status} />
          )}
          {values.sort && <input type="hidden" name="sort" value={values.sort} />}
          {values.category && (
            <input type="hidden" name="kategori" value={values.category} />
          )}
          <input type="hidden" name="page" value="1" />
          <input type="hidden" name="priceMin" value={localValues.priceMin || ""} />
          <input type="hidden" name="priceMax" value={localValues.priceMax || ""} />

          <FilterSection title="Rentang Harga" action={resetButton}>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {PRICE_PRESETS.map((preset) => {
                const active =
                  (localValues.priceMin || "") === preset.priceMin &&
                  (localValues.priceMax || "") === preset.priceMax;
                return (
                  <button
                    key={preset.label}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      setLocalValues((prev) => ({
                        ...prev,
                        priceMin: preset.priceMin,
                        priceMax: preset.priceMax,
                      }))
                    }
                    className={`inline-flex min-h-11 items-center rounded-full border px-2.5 text-[11px] font-medium transition lg:min-h-0 lg:py-1.5 ${
                      active
                        ? "border-brand bg-brand-soft text-brand-dark"
                        : "border-line bg-surface text-muted-strong hover:border-brand/30 hover:text-brand"
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            <div className="mt-3 flex items-center justify-between">
              <span className="rounded-full bg-ink px-2.5 py-1 text-[10px] font-semibold text-white">
                {formatRupiah(minValue)}
              </span>
              <span className="rounded-full bg-ink px-2.5 py-1 text-[10px] font-semibold text-white">
                {maxValue >= MAX_PRICE ? "Rp 1.5jt+" : formatRupiah(maxValue)}
              </span>
            </div>

            <div className="relative mt-3 h-6">
              <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-line" />
              <div
                className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-brand"
                style={{
                  left: `${minPercent}%`,
                  width: `${Math.max(maxPercent - minPercent, 0)}%`,
                }}
              />
              <input
                type="range"
                min={0}
                max={MAX_PRICE}
                step={50000}
                value={minValue}
                onChange={(e) => {
                  const next = Math.min(Number(e.target.value), maxValue);
                  setLocalValues((prev) => ({
                    ...prev,
                    priceMin: next <= 0 ? "" : String(next),
                  }));
                }}
                className="range-dual"
                aria-label="Harga minimal"
              />
              <input
                type="range"
                min={0}
                max={MAX_PRICE}
                step={50000}
                value={maxValue}
                onChange={(e) => {
                  const next = Math.max(Number(e.target.value), minValue);
                  setLocalValues((prev) => ({
                    ...prev,
                    priceMax: next >= MAX_PRICE ? "" : String(next),
                  }));
                }}
                className="range-dual"
                aria-label="Harga maksimal"
              />
            </div>
          </FilterSection>

          <FilterSection title="Kondisi Barang">
            <div className="mt-2 space-y-0.5">
              <CheckRow
                name="condition"
                value=""
                label="Semua"
                checked={!localValues.condition}
                onChange={() =>
                  setLocalValues((prev) => ({ ...prev, condition: "" }))
                }
              />
              {PRODUCT_CONDITIONS.map((condition) => (
                <CheckRow
                  key={condition.value}
                  name="condition"
                  value={condition.value}
                  label={condition.label}
                  checked={localValues.condition === condition.value}
                  onChange={(value) =>
                    setLocalValues((prev) => ({ ...prev, condition: value }))
                  }
                />
              ))}
            </div>
          </FilterSection>

          <FilterSection title="Kampus">
            <div className="mt-2 space-y-0.5">
              <CheckRow
                name="campus"
                value=""
                label="Semua Kampus"
                checked={!localValues.campus}
                onChange={() => setLocalValues((prev) => ({ ...prev, campus: "" }))}
              />
              {CAMPUSES.map((campus) => (
                <CheckRow
                  key={campus.slug}
                  name="campus"
                  value={campus.slug}
                  label={campus.name}
                  icon={<MapPin className="size-3.5 shrink-0 text-muted-strong" />}
                  checked={localValues.campus === campus.slug}
                  onChange={(value) =>
                    setLocalValues((prev) => ({ ...prev, campus: value }))
                  }
                />
              ))}
            </div>
          </FilterSection>

          <div className="p-4">
            <button
              type="submit"
              className="btn-primary w-full"
            >
              Terapkan Filter
            </button>
          </div>
        </form>
      </aside>
    </>
  );
}
