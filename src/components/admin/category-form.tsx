"use client";

import { useActionState } from "react";
import { Plus } from "lucide-react";

import { createCategoryAction } from "@/server/actions/admin";
import { initialActionState } from "@/lib/action-state";
import { Button } from "@/components/ui/button";

export function CategoryForm() {
  const [state, formAction, pending] = useActionState(createCategoryAction, initialActionState);

  return (
    <form action={formAction} className="space-y-2">
      <div className="flex gap-2">
        <input
          name="name"
          className="field"
          placeholder="Nama kategori baru"
          required
        />
        <Button type="submit" disabled={pending} className="shrink-0">
          <Plus className="size-4" /> {pending ? "..." : "Tambah"}
        </Button>
      </div>
      {state.message ? (
        <p
          className={`text-xs ${
            state.status === "success" ? "text-emerald-600" : "text-rose-600"
          }`}
        >
          {state.message}
        </p>
      ) : null}
      {state.errors?.name ? (
        <p className="text-xs text-rose-600">{state.errors.name[0]}</p>
      ) : null}
    </form>
  );
}
