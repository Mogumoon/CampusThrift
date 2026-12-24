"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import { logoutAction } from "@/server/actions/auth";
import { Avatar } from "@/components/ui/avatar";

type ProfileMenuProps = {
  name: string;
  email: string;
  campusName: string | null;
  isAdmin: boolean;
};

export function ProfileMenu({ name, email, campusName, isAdmin }: ProfileMenuProps) {
  const menuRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      const menu = menuRef.current;
      if (!menu?.open) return;
      if (event.target instanceof Node && !menu.contains(event.target)) {
        menu.open = false;
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        menuRef.current?.removeAttribute("open");
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <details ref={menuRef} className="relative ml-0.5">
      <summary className="flex cursor-pointer list-none items-center gap-2 rounded-full p-1 transition hover:bg-[var(--color-brand-soft)] [&::-webkit-details-marker]:hidden">
        <Avatar name={name} size="sm" />
      </summary>
      <div className="absolute right-0 mt-2 w-60 overflow-hidden rounded-2xl border border-line bg-surface shadow-[var(--shadow-soft-lg)]">
        <div className="border-b border-line px-4 py-3">
          <p className="truncate text-sm font-medium text-ink">{name}</p>
          <p className="truncate text-xs text-muted-strong">{email}</p>
          <p className="mt-1 text-[11px] text-muted-strong">
            {campusName ?? "Gunadarma"}
            {isAdmin ? " · Admin" : ""}
          </p>
        </div>
        <div className="p-1.5 text-sm">
          <Link href="/akun" className="block rounded-xl px-3 py-2 text-ink hover:bg-[var(--color-brand-soft)]">
            Profil
          </Link>
          <Link href="/wishlist" className="block rounded-xl px-3 py-2 text-ink hover:bg-[var(--color-brand-soft)]">
            Wishlist
          </Link>
          <Link href="/dashboard" className="block rounded-xl px-3 py-2 text-ink hover:bg-[var(--color-brand-soft)]">
            Dashboard penjual
          </Link>
          {isAdmin ? (
            <Link href="/admin" className="block rounded-xl px-3 py-2 text-ink hover:bg-[var(--color-brand-soft)]">
              Panel admin
            </Link>
          ) : null}
          <form action={logoutAction}>
            <button
              type="submit"
              className="block w-full rounded-xl px-3 py-2 text-left text-ink hover:bg-[var(--color-brand-soft)]"
            >
              Keluar
            </button>
          </form>
        </div>
      </div>
    </details>
  );
}
