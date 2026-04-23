"use client";

import Image from "next/image";
import { useState } from "react";
import { submitOrder } from "@/lib/firebase/orders";
import { formatCurrency } from "@/lib/utils";
import { CartItem } from "@/types";
import { EmptyState } from "@/components/shared/empty-state";

type CartSummaryProps = {
  items: CartItem[];
  onIncrease: (productId: string) => void;
  onDecrease: (productId: string) => void;
  onClear: () => void;
};

export function CartSummary({
  items,
  onIncrease,
  onDecrease,
  onClear,
}: CartSummaryProps) {
  const [tableNumber, setTableNumber] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  async function handleSubmitOrder() {
    if (!items.length || !tableNumber.trim()) {
      setError("Please add items and enter a table number before placing the order.");
      return;
    }

    try {
      setSubmitting(true);
      setError(null);
      setFeedback(null);

      await submitOrder({ items, tableNumber });

      onClear();
      setTableNumber("");
      setFeedback("Order sent to the kitchen successfully.");
    } catch (caughtError) {
      const message =
        caughtError instanceof Error ? caughtError.message : "Unable to place the order.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Your Cart</h2>
          <p className="text-sm text-[color:var(--muted)]">
            Review your drinks and send them straight to the bar.
          </p>
        </div>
        {items.length > 0 ? (
          <button
            type="button"
            onClick={onClear}
            className="text-sm font-semibold text-[color:var(--danger)]"
          >
            Clear
          </button>
        ) : null}
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="Cart is empty"
          description="Add espresso, pastries, or signature drinks to start an order."
        />
      ) : (
        <div className="space-y-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-4 rounded-3xl border border-[color:var(--line)] bg-white/80 p-3"
            >
              <div className="relative h-16 w-16 overflow-hidden rounded-2xl">
                <Image
                  src={item.imageUrl}
                  alt={item.name}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{item.name}</p>
                <p className="text-sm text-[color:var(--muted)]">
                  {formatCurrency(item.price)} each
                </p>
              </div>

              <div className="flex items-center gap-2 rounded-full border border-[color:var(--line)] bg-[color:var(--background-alt)] px-2 py-1">
                <button
                  type="button"
                  onClick={() => onDecrease(item.id)}
                  className="grid h-8 w-8 place-items-center rounded-full bg-white font-bold"
                >
                  -
                </button>
                <span className="w-6 text-center text-sm font-semibold">{item.quantity}</span>
                <button
                  type="button"
                  onClick={() => onIncrease(item.id)}
                  className="grid h-8 w-8 place-items-center rounded-full bg-white font-bold"
                >
                  +
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="rounded-[2rem] border border-[color:var(--line)] bg-white/80 p-4">
        <label className="block text-sm font-semibold text-[color:var(--muted)]">
          Table Number
        </label>
        <input
          value={tableNumber}
          onChange={(event) => setTableNumber(event.target.value)}
          placeholder="e.g. 12"
          className="mt-2 w-full rounded-2xl border border-[color:var(--line)] bg-white px-4 py-3 outline-none transition focus:border-[color:var(--accent)]"
        />

        <div className="mt-4 flex items-center justify-between">
          <span className="text-sm text-[color:var(--muted)]">Order total</span>
          <span className="text-2xl font-bold">{formatCurrency(total)}</span>
        </div>

        {feedback ? (
          <p className="mt-3 text-sm font-medium text-[color:var(--success)]">{feedback}</p>
        ) : null}
        {error ? (
          <p className="mt-3 text-sm font-medium text-[color:var(--danger)]">{error}</p>
        ) : null}

        <button
          type="button"
          onClick={handleSubmitOrder}
          disabled={submitting || items.length === 0 || !tableNumber.trim()}
          className="mt-4 w-full rounded-2xl bg-[color:var(--primary)] px-4 py-3 font-semibold text-white transition hover:bg-[color:var(--primary-strong)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Sending order..." : "Order Now"}
        </button>
      </div>
    </div>
  );
}
