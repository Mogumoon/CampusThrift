"use client";

import { useState, type ReactNode } from "react";
import { X } from "lucide-react";

import { cn } from "@/lib/utils";

export function StatusBanner({
  tone,
  className,
  children,
}: {
  tone: "success" | "error";
  className?: string;
  children: ReactNode;
}) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex items-start justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-sm",
        tone === "success"
          ? "border-[var(--color-success)/0.2] bg-[var(--color-success-soft)] text-[var(--color-success-text)]"
          : "border-[var(--color-danger)/0.2] bg-[var(--color-danger-soft)] text-[var(--color-danger)]",
        className,
      )}
    >
      <span className="min-w-0 flex-1">{children}</span>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Tutup pesan"
        className="-mr-1 -mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full transition hover:bg-ink/5 focus-visible:outline-offset-1"
      >
        <X className="size-3.5" />
      </button>
    </div>
  );
}
