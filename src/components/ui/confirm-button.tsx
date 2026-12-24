"use client";

import { useId, useRef, type ReactNode } from "react";

export function ConfirmButton({
  message,
  title = "Yakin lanjutkan?",
  confirmLabel = "Lanjutkan",
  confirmClassName = "btn-danger",
  className,
  children,
}: {
  message: string;
  title?: string;
  confirmLabel?: string;
  confirmClassName?: string;
  className?: string;
  children: ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  return (
    <>
      <button
        type="button"
        className={className}
        aria-haspopup="dialog"
        onClick={() => dialogRef.current?.showModal()}
      >
        {children}
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        className="m-auto w-[min(92vw,26rem)] rounded-2xl border border-line bg-surface p-5 text-left text-ink shadow-[var(--shadow-soft-lg)] backdrop:bg-ink/45"
      >
        <h2 id={titleId} className="text-base font-semibold text-ink">
          {title}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-strong">{message}</p>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            className="btn-secondary px-4 py-2 text-xs"
            onClick={() => dialogRef.current?.close()}
          >
            Batal
          </button>
          <button type="submit" className={`${confirmClassName} px-4 py-2 text-xs`}>
            {confirmLabel}
          </button>
        </div>
      </dialog>
    </>
  );
}
