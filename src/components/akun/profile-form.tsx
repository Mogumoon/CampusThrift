"use client";

import { useActionState } from "react";
import { Check } from "lucide-react";

import { updateProfileAction } from "@/server/actions/product";
import { initialActionState } from "@/lib/action-state";
import { FAKULTAS } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { StatusBanner } from "@/components/ui/status-banner";

type Option = { id: string; name: string };

export function ProfileForm({
  campuses,
  initial,
}: {
  campuses: Option[];
  initial: {
    name: string;
    whatsapp: string;
    campusId: string;
    fakultas: string;
    prodi: string;
  };
}) {
  const [state, formAction, pending] = useActionState(updateProfileAction, initialActionState);

  return (
    <form action={formAction} className="space-y-4">
      {state.message ? (
        <StatusBanner tone={state.status === "success" ? "success" : "error"}>
          {state.message}
        </StatusBanner>
      ) : null}

      <div>
        <label className="label" htmlFor="name">Nama lengkap</label>
        <input id="name" name="name" className="field" defaultValue={initial.name} required />
        {state.errors?.name ? (
          <p className="mt-1 text-xs text-rose-600">{state.errors.name[0]}</p>
        ) : null}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="whatsapp">WhatsApp</label>
          <input
            id="whatsapp"
            name="whatsapp"
            inputMode="tel"
            className="field"
            defaultValue={initial.whatsapp}
            placeholder="08xxxxxxxxxx"
          />
          {state.errors?.whatsapp ? (
            <p className="mt-1 text-xs text-rose-600">{state.errors.whatsapp[0]}</p>
          ) : null}
        </div>
        <div>
          <label className="label" htmlFor="campusId">Kampus</label>
          <select id="campusId" name="campusId" className="field" defaultValue={initial.campusId} required>
            <option value="">Pilih kampus</option>
            {campuses.map((campus) => (
              <option key={campus.id} value={campus.id}>{campus.name}</option>
            ))}
          </select>
          {state.errors?.campusId ? (
            <p className="mt-1 text-xs text-rose-600">{state.errors.campusId[0]}</p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="fakultas">Fakultas</label>
          <select id="fakultas" name="fakultas" className="field" defaultValue={initial.fakultas} required>
            <option value="">Pilih fakultas</option>
            {FAKULTAS.map((fakultas) => (
              <option key={fakultas} value={fakultas}>{fakultas}</option>
            ))}
          </select>
          {state.errors?.fakultas ? (
            <p className="mt-1 text-xs text-rose-600">{state.errors.fakultas[0]}</p>
          ) : null}
        </div>
        <div>
          <label className="label" htmlFor="prodi">Program studi</label>
          <input id="prodi" name="prodi" className="field" defaultValue={initial.prodi} required />
          {state.errors?.prodi ? (
            <p className="mt-1 text-xs text-rose-600">{state.errors.prodi[0]}</p>
          ) : null}
        </div>
      </div>

      <Button type="submit" disabled={pending}>
        <Check className="size-4" /> {pending ? "Menyimpan..." : "Simpan profil"}
      </Button>
    </form>
  );
}
