"use client";

import Image from "next/image";
import { useState } from "react";
import { deleteProduct, updateProductPrice } from "@/lib/firebase/products";
import { formatCurrency } from "@/lib/utils";
import { Product } from "@/types";

type InventoryListProps = {
  products: Product[];
};

export function InventoryList({ products }: InventoryListProps) {
  const [draftPrices, setDraftPrices] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSave(product: Product) {
    const nextPrice = draftPrices[product.id];

    if (!nextPrice) {
      return;
    }

    try {
      setBusyId(product.id);
      setError(null);
      await updateProductPrice(product.id, Number(nextPrice));
    } catch (caughtError) {
      const message =
        caughtError instanceof Error ? caughtError.message : "Unable to update price.";
      setError(message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(product: Product) {
    try {
      setBusyId(product.id);
      setError(null);
      await deleteProduct(product.id, product.storagePath);
    } catch (caughtError) {
      const message =
        caughtError instanceof Error ? caughtError.message : "Unable to delete product.";
      setError(message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="glass-panel rounded-[2rem] p-6">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold">Inventory Control</h2>
          <p className="mt-2 text-sm leading-6 text-[color:var(--muted)]">
            Adjust live prices or retire items from the digital menu in real time.
          </p>
        </div>
        <span className="rounded-full bg-white/80 px-3 py-1 text-sm font-semibold text-[color:var(--muted)]">
          {products.length} items
        </span>
      </div>

      {error ? <p className="mb-4 text-sm font-medium text-[color:var(--danger)]">{error}</p> : null}

      <div className="space-y-4">
        {products.map((product) => (
          <div
            key={product.id}
            className="grid gap-4 rounded-[1.75rem] border border-[color:var(--line)] bg-white/80 p-4 md:grid-cols-[88px_minmax(0,1fr)_180px]"
          >
            <div className="relative h-[88px] overflow-hidden rounded-3xl">
              <Image
                src={product.imageUrl}
                alt={product.name}
                fill
                sizes="88px"
                className="object-cover"
              />
            </div>

            <div className="min-w-0">
              <h3 className="truncate text-lg font-semibold">{product.name}</h3>
              <p className="mt-1 text-sm text-[color:var(--muted)]">
                Current price: {formatCurrency(product.price)}
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <input
                type="number"
                min="0"
                step="0.01"
                value={draftPrices[product.id] ?? product.price.toString()}
                onChange={(event) =>
                  setDraftPrices((current) => ({
                    ...current,
                    [product.id]: event.target.value,
                  }))
                }
                className="rounded-2xl border border-[color:var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[color:var(--accent)]"
              />

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleSave(product)}
                  disabled={busyId === product.id}
                  className="flex-1 rounded-2xl bg-[color:var(--primary)] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[color:var(--primary-strong)] disabled:opacity-60"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(product)}
                  disabled={busyId === product.id}
                  className="rounded-2xl bg-rose-100 px-4 py-3 text-sm font-semibold text-rose-800 transition hover:bg-rose-200 disabled:opacity-60"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

