import type { Metadata } from "next";
import Link from "next/link";

import { firstParam } from "@/lib/utils";
import { VerifyEmailForm } from "@/components/auth/verify-email-form";

export const metadata: Metadata = { title: "Verifikasi Email" };

export default async function VerifyPage({ searchParams }: PageProps<"/verifikasi">) {
  const params = await searchParams;
  const email = firstParam(params.email as string | string[] | undefined);
  const sent = firstParam(params.sent as string | string[] | undefined);
  const error = firstParam(params.error as string | string[] | undefined);

  if (!email) {
    return (
      <div>
        <p className="eyebrow">Verifikasi email</p>
        <h1 className="mt-2 font-[family-name:var(--font-display)] text-[28px] font-semibold leading-tight tracking-tight text-ink">
          Email belum diketahui
        </h1>
        <p className="mt-2 text-sm text-muted-strong">
          Buka halaman ini lewat proses daftar atau masuk, supaya kami tahu email mana
          yang perlu diverifikasi.
        </p>
        <Link
          href="/register"
          className="mt-6 inline-block text-sm font-medium text-ink underline underline-offset-4"
        >
          Daftar akun
        </Link>
      </div>
    );
  }

  return <VerifyEmailForm email={email} sent={sent} error={error} />;
}
