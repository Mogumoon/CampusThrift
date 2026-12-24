import Link from "next/link";
import { MapPin } from "lucide-react";

import { CONDITION_LABEL, STATUS_LABEL, STATUS_STYLE } from "@/lib/constants";
import { formatRupiah, timeAgo } from "@/lib/utils";
import { WishlistButton } from "@/components/produk/wishlist-button";

type ProductCardProps = {
  product: {
    id: string;
    title: string;
    price: number;
    status: string;
    condition: string;
    createdAt: Date;
    images: { url: string }[];
    category: { name: string };
    campus: { name: string };
  };
  isLoggedIn?: boolean;
  inWishlist?: boolean;
  showWishlist?: boolean;
  priority?: boolean;
};

export function ProductCard({
  product,
  isLoggedIn = false,
  inWishlist = false,
  showWishlist = true,
  priority = false,
}: ProductCardProps) {
  const cover = product.images[0]?.url;
  const conditionLabel = CONDITION_LABEL[product.condition] ?? product.condition;

  return (
    <div className="group card card-hover relative flex flex-col overflow-hidden">
      <Link href={`/produk/${product.id}`} className="flex flex-1 flex-col">
        <div className="relative aspect-square overflow-hidden bg-paper-deep">
          {cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={cover}
              alt={product.title}
              loading={priority ? "eager" : "lazy"}
              fetchPriority={priority ? "high" : undefined}
              className={`size-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
                product.status === "SOLD" ? "opacity-70 saturate-50" : ""
              }`}
            />
          ) : (
            <div className="flex size-full items-center justify-center text-xs text-muted-strong">
              Tanpa foto
            </div>
          )}

          {product.status !== "AVAILABLE" ? (
            <span className={`badge absolute left-2.5 top-2.5 shadow-[var(--shadow-soft)] ${STATUS_STYLE[product.status] ?? ""}`}>
              {STATUS_LABEL[product.status] ?? product.status}
            </span>
          ) : null}
        </div>

        <div className="flex flex-1 flex-col p-3.5">
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug text-ink transition-colors group-hover:text-brand">
            {product.title}
          </h3>
          <p className="mt-1.5 font-[family-name:var(--font-display)] text-[19px] font-semibold leading-none tracking-tight tabular-nums text-ink">
            {formatRupiah(product.price)}
          </p>

          <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-3">
            <span className="chip chip-cream">
              <MapPin className="size-3" />
              <span className="max-w-[8.5rem] truncate">{product.campus.name}</span>
            </span>
            <span className="chip chip-brand">{conditionLabel}</span>
          </div>

          <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-muted-strong">
            <span className="truncate">{product.category.name}</span>
            <span className="shrink-0">{timeAgo(product.createdAt)}</span>
          </div>
        </div>
      </Link>

      {showWishlist ? (
        <div className="absolute right-2.5 top-2.5 z-10">
          <WishlistButton
            productId={product.id}
            initialActive={inWishlist}
            isLoggedIn={isLoggedIn}
            compact
          />
        </div>
      ) : null}
    </div>
  );
}
