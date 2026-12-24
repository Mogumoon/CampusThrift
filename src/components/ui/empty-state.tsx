import type { ReactNode } from "react";
import Link from "next/link";

export function EmptyState({
  title,
  description,
  icon,
  action,
}: {
  title: string;
  description: string;
  icon?: ReactNode;
  action?: { href: string; label: string };
}) {
  return (
    <div className="card flex flex-col items-center justify-center gap-3 px-6 py-16 text-center">
      {icon ? (
        <div className="flex size-12 items-center justify-center rounded-full bg-brand-soft text-brand">
          {icon}
        </div>
      ) : null}
      <h3 className="font-[family-name:var(--font-display)] text-xl font-semibold text-ink">{title}</h3>
      <p className="max-w-sm text-sm text-muted-strong">{description}</p>
      {action ? (
        <Link href={action.href} className="btn-primary mt-2">
          {action.label}
        </Link>
      ) : null}
    </div>
  );
}
