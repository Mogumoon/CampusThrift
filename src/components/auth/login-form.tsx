"use client";

import Link from "next/link";
import { useActionState } from "react";

import { loginAction } from "@/server/actions/auth";
import { initialActionState } from "@/lib/action-state";
import { Button } from "@/components/ui/button";
import { StatusBanner } from "@/components/ui/status-banner";

export function LoginForm({ next, saved }: { next: string; saved?: string }) {
  const [state, formAction, pending] = useActionState(loginAction, initialActionState);

  return (
    <div>
      <p className="eyebrow">Masuk</p>
      <h1 className="mt-2 font-[family-name:var(--font-display)] text-[28px] font-semibold leading-tight tracking-tight text-ink">
        Masuk ke akunmu
      </h1>
      <p className="mt-2 text-sm text-muted-strong">
        Lanjut cari barang, cek tawaran, atau pantau daganganmu.
      </p>

      <form action={formAction} className="mt-7 space-y-4">
        <input type="hidden" name="next" value={next} />

        {saved ? <StatusBanner tone="success">{saved}</StatusBanner> : null}

        {state.message ? <StatusBanner tone="error">{state.message}</StatusBanner> : null}

        <div>
          <label className="label" htmlFor="email">Email</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="nama@gmail.com"
            className="field"
            required
          />
          {state.errors?.email ? (
            <p className="mt-1 text-xs text-rose-600">{state.errors.email[0]}</p>
          ) : null}
        </div>

        <div>
          <label className="label" htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            className="field"
            required
          />
          {state.errors?.password ? (
            <p className="mt-1 text-xs text-rose-600">{state.errors.password[0]}</p>
          ) : null}
        </div>

        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? "Memeriksa…" : "Masuk"}
        </Button>
      </form>

      <p className="mt-6 text-sm text-muted-strong">
        Belum punya akun?{" "}
        <Link href="/register" className="font-medium text-ink underline underline-offset-4">
          Daftar
        </Link>
      </p>
    </div>
  );
}
