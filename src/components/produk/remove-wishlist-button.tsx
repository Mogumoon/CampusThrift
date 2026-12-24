"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Heart, LoaderCircle } from "lucide-react";

import { toggleWishlistAction } from "@/server/actions/product";

export function RemoveWishlistButton({ productId }: { productId: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <button
      type="button"
      aria-label="Hapus dari wishlist"
      disabled={pending}
      onClick={(event) => {
        event.preventDefault();
        startTransition(async () => {
          await toggleWishlistAction(productId);
          router.refresh();
        });
      }}
      className="absolute right-2.5 top-2.5 z-10 flex size-11 items-center justify-center rounded-full bg-white text-rose-500 shadow-sm transition"
    >
      {pending ? (
        <LoaderCircle className="size-4 animate-spin" />
      ) : (
        <Heart className="size-4 fill-current" />
      )}
    </button>
  );
}
