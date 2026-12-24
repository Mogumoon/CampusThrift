"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";

import {
  resendVerificationAction,
  verifyEmailAction,
} from "@/server/actions/verification";
import { initialActionState } from "@/lib/action-state";
import { Button } from "@/components/ui/button";
import { StatusBanner } from "@/components/ui/status-banner";

const RESEND_COOLDOWN_SECONDS = 30;

export function VerifyEmailForm({
  email,
  sent,
  error,
}: {
  email: string;
  sent?: string;
  error?: string;
}) {
  const [state, formAction, pending] = useActionState(verifyEmailAction, initialActionState);
  const [resendState, resendAction, resending] = useActionState(
    resendVerificationAction,
    initialActionState,
  );
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((value) => value - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  return (
    <div>
      <p className="eyebrow">Verifikasi email</p>
      <h1 className="mt-2 font-[family-name:var(--font-display)] text-[28px] font-semibold leading-tight tracking-tight text-ink">
        Cek emailmu
      </h1>
      <p className="mt-2 text-sm text-muted-strong">
        Kami mengirim kode 6 angka ke{" "}
        <span className="font-medium text-ink">{email}</span>. Kode berlaku 10 menit.
      </p>

      {sent ? (
        <StatusBanner tone="success" className="mt-5">
          Kode verifikasi sudah dikirim.
        </StatusBanner>
      ) : null}
      {error ? (
        <StatusBanner tone="error" className="mt-5">
          {error}
        </StatusBanner>
      ) : null}
      {state.message ? (
        <StatusBanner tone="error" className="mt-5">
          {state.message}
        </StatusBanner>
      ) : null}

      <form action={formAction} className="mt-6 space-y-4">
        <input type="hidden" name="email" value={email} />
        <div>
          <label className="label" htmlFor="code">Kode verifikasi</label>
          <input
            id="code"
            name="code"
            inputMode="numeric"
            autoComplete="one-time-code"
            pattern="\d{6}"
            maxLength={6}
            placeholder="000000"
            className="field text-center text-lg font-semibold tracking-[0.4em]"
            required
          />
          {state.errors?.code ? (
            <p className="mt-1 text-xs text-rose-600">{state.errors.code[0]}</p>
          ) : null}
        </div>

        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? "Memeriksa…" : "Verifikasi & masuk"}
        </Button>
      </form>

      <form
        action={resendAction}
        className="mt-3"
        onSubmit={() => {
          // Jeda 30 detik supaya tombol tidak bisa diklik berulang; server juga membatasi.
          setCooldown(RESEND_COOLDOWN_SECONDS);
        }}
      >
        <input type="hidden" name="email" value={email} />
        <button
          type="submit"
          disabled={resending || cooldown > 0}
          className="w-full text-center text-sm font-medium text-muted-strong underline underline-offset-4 transition hover:text-ink disabled:no-underline disabled:opacity-60"
        >
          {resending
            ? "Mengirim…"
            : cooldown > 0
              ? `Kirim ulang dalam ${cooldown} detik`
              : "Kirim ulang kode"}
        </button>
      </form>

      {resendState.message ? (
        <StatusBanner
          tone={resendState.status === "success" ? "success" : "error"}
          className="mt-3"
        >
          {resendState.message}
        </StatusBanner>
      ) : null}

      <p className="mt-6 text-sm text-muted-strong">
        Sudah terverifikasi?{" "}
        <Link href="/login" className="font-medium text-ink underline underline-offset-4">
          Masuk
        </Link>
      </p>
    </div>
  );
}
