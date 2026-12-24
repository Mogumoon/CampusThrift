"use client";

import Link from "next/link";
import { useActionState } from "react";

import { registerAction } from "@/server/actions/auth";
import { initialActionState } from "@/lib/action-state";
import { FAKULTAS } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { StatusBanner } from "@/components/ui/status-banner";

type CampusOption = { id: string; name: string };

function FieldError({ messages }: { messages?: string[] }) {
  if (!messages?.length) return null;
  return <p className="mt-1 text-xs text-rose-600">{messages[0]}</p>;
}

export function RegisterForm({ campuses }: { campuses: CampusOption[] }) {
  const [state, formAction, pending] = useActionState(registerAction, initialActionState);

  return (
    <div>
      <p className="eyebrow">Pendaftaran</p>
      <h1 className="mt-2 font-[family-name:var(--font-display)] text-[28px] font-semibold leading-tight tracking-tight text-ink">
        Buat akun Campus Thrift
      </h1>
      <p className="mt-2 text-sm text-muted-strong">
        Pakai email yang aktif — kode verifikasi 6 angka dikirim ke sana. Data NPM,
        fakultas, dan kampus dipakai sebagai klaim mahasiswa.
      </p>

      <form action={formAction} className="mt-6 space-y-4">
        {state.message ? <StatusBanner tone="error">{state.message}</StatusBanner> : null}

        <div>
          <label className="label" htmlFor="name">Nama lengkap</label>
          <input id="name" name="name" className="field" placeholder="Nama sesuai KTM" required />
          <FieldError messages={state.errors?.name} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="npm">NPM</label>
            <input
              id="npm"
              name="npm"
              inputMode="numeric"
              className="field"
              placeholder="50421xxx"
              required
            />
            <FieldError messages={state.errors?.npm} />
          </div>
          <div>
            <label className="label" htmlFor="whatsapp">WhatsApp (opsional)</label>
            <input
              id="whatsapp"
              name="whatsapp"
              inputMode="tel"
              className="field"
              placeholder="08xxxxxxxxxx"
            />
            <FieldError messages={state.errors?.whatsapp} />
          </div>
        </div>

        <div>
          <label className="label" htmlFor="email">Email aktif</label>
          <input
            id="email"
            name="email"
            type="email"
            className="field"
            placeholder="nama@gmail.com"
            required
          />
          <FieldError messages={state.errors?.email} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="campusId">Kampus</label>
            <select id="campusId" name="campusId" className="field" required>
              <option value="">Pilih kampus</option>
              {campuses.map((campus) => (
                <option key={campus.id} value={campus.id}>{campus.name}</option>
              ))}
            </select>
            <FieldError messages={state.errors?.campusId} />
          </div>
          <div>
            <label className="label" htmlFor="fakultas">Fakultas</label>
            <select id="fakultas" name="fakultas" className="field" required>
              <option value="">Pilih fakultas</option>
              {FAKULTAS.map((fakultas) => (
                <option key={fakultas} value={fakultas}>{fakultas}</option>
              ))}
            </select>
            <FieldError messages={state.errors?.fakultas} />
          </div>
        </div>

        <div>
          <label className="label" htmlFor="prodi">Program studi</label>
          <input
            id="prodi"
            name="prodi"
            className="field"
            placeholder="Contoh: Teknik Informatika"
            required
          />
          <FieldError messages={state.errors?.prodi} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              className="field"
              placeholder="Minimal 8 karakter"
              required
            />
            <FieldError messages={state.errors?.password} />
          </div>
          <div>
            <label className="label" htmlFor="confirmPassword">Ulangi password</label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              className="field"
              placeholder="Ulangi password"
              required
            />
            <FieldError messages={state.errors?.confirmPassword} />
          </div>
        </div>

        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? "Membuat akun…" : "Daftar"}
        </Button>
      </form>

      <p className="mt-5 text-sm text-muted-strong">
        Sudah punya akun?{" "}
        <Link href="/login" className="font-medium text-ink underline underline-offset-4">
          Masuk
        </Link>
      </p>
    </div>
  );
}
