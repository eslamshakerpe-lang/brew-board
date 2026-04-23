import Image from "next/image";
import { cn, formatCurrency } from "@/lib/utils";
import { Product } from "@/types";

type MenuGridProps = {
  products: Product[];
  onAdd: (product: Product) => void;
  highlightedProductId?: string | null;
};

export function MenuGrid({ products, onAdd, highlightedProductId }: MenuGridProps) {
  return (
    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {products.map((product) => (
        <article
          key={product.id}
          className={cn(
            "soft-ring group overflow-hidden rounded-[2rem] bg-[color:var(--panel-strong)] transition",
            highlightedProductId === product.id &&
              "ring-2 ring-[color:var(--accent)] shadow-[0_0_0_4px_rgba(217,143,65,0.16)]",
          )}
        >
          <div className="relative h-56 overflow-hidden">
            <Image
              src={product.imageUrl}
              alt={product.name}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw"
              className="object-cover transition duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/35 to-transparent" />
            {highlightedProductId === product.id ? (
              <div className="absolute right-4 top-4 rounded-full bg-emerald-500 px-3 py-1 text-xs font-bold text-white shadow-lg">
                Added
              </div>
            ) : null}
          </div>

          <div className="space-y-4 p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-semibold">{product.name}</h3>
                <p className="mt-1 text-sm text-[color:var(--muted)]">
                  Freshly prepared and ready for quick pickup.
                </p>
              </div>
              <span className="rounded-full bg-[color:rgba(217,143,65,0.16)] px-3 py-1 text-sm font-semibold text-[color:var(--primary)]">
                {formatCurrency(product.price)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => onAdd(product)}
              className="w-full rounded-2xl bg-[color:var(--primary)] px-4 py-3 font-semibold text-white transition hover:bg-[color:var(--primary-strong)]"
            >
              Add to cart
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
