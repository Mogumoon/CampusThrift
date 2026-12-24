"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Heart } from "lucide-react";

import { toggleWishlistAction } from "@/server/actions/product";

export function WishlistButton({
  productId,
  initialActive,
  isLoggedIn,
  compact = false,
}: {
  productId: string;
  initialActive: boolean;
  isLoggedIn: boolean;
  compact?: boolean;
}) {
  const router = useRouter();
  const [active, setActive] = useState(initialActive);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  function toggle() {
    if (!isLoggedIn) {
      router.push(`/login?next=/produk/${productId}`);
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await toggleWishlistAction(productId);
      if (result.error) {
        setError(result.error);
        return;
      }
      setActive(Boolean(result.active));
      router.refresh();
    });
  }

  return (
    <div>
      <button
        type="button"
        onClick={toggle}
        disabled={pending}
        className={
          compact
            ? `flex size-11 items-center justify-center rounded-full bg-white shadow-sm transition ${
                active ? "text-rose-500" : "text-muted-strong hover:text-rose-500"
              }`
            : `flex size-11 items-center justify-center rounded-full border transition ${
                active
                  ? "border-rose-200 bg-rose-50 text-rose-500"
                  : "border-line bg-surface text-muted-strong hover:border-rose-200 hover:text-rose-500"
              }`
        }
        aria-label={active ? "Hapus dari wishlist" : "Simpan ke wishlist"}
      >
        <Heart className={compact ? `size-4 ${active ? "fill-current" : ""}` : `size-5 ${active ? "fill-current" : ""}`} />
      </button>
      {error ? (
        <p className={compact ? "sr-only" : "mt-1 text-xs text-rose-600"}>{error}</p>
      ) : null}
    </div>
  );
}
