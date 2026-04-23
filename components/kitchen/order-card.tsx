"use client";

import { useState } from "react";
import { completeOrder } from "@/lib/firebase/orders";
import { formatCurrency, formatOrderTime } from "@/lib/utils";
import { Order } from "@/types";

type OrderCardProps = {
  order: Order;
};

export function OrderCard({ order }: OrderCardProps) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleComplete() {
    try {
      setSubmitting(true);
      setError(null);
      await completeOrder(order.id);
    } catch (caughtError) {
      const message =
        caughtError instanceof Error ? caughtError.message : "Unable to complete order.";
      setError(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <article className="glass-panel rounded-[2rem] p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-[color:var(--accent)]">
            {order.serviceType === "dine-in" ? `Table ${order.tableNumber}` : "Takeaway"}
          </p>
          <h3 className="mt-2 text-2xl font-semibold">New Kitchen Ticket</h3>
          <p className="mt-1 text-sm text-[color:var(--muted)]">
            Received at {formatOrderTime(order.createdAt)}
          </p>
        </div>
        <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
          Active
        </span>
      </div>

      <div className="mt-6 space-y-3">
        {order.items.map((item) => (
          <div
            key={`${order.id}-${item.productId}`}
            className="flex items-center justify-between rounded-3xl border border-[color:var(--line)] bg-white/80 px-4 py-3"
          >
            <div>
              <p className="font-semibold">
                {item.quantity} x {item.name}
              </p>
              <p className="text-sm text-[color:var(--muted)]">{formatCurrency(item.price)}</p>
            </div>
            <span className="text-sm font-semibold text-[color:var(--muted)]">
              {formatCurrency(item.price * item.quantity)}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-6 flex items-center justify-between">
        <div>
          <p className="text-sm text-[color:var(--muted)]">Order total</p>
          <p className="text-2xl font-bold">{formatCurrency(order.total)}</p>
        </div>

        <button
          type="button"
          onClick={handleComplete}
          disabled={submitting}
          className="rounded-2xl bg-[color:var(--success)] px-5 py-3 font-semibold text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? "Completing..." : "Mark Completed & Archive"}
        </button>
      </div>

      {error ? <p className="mt-4 text-sm font-medium text-[color:var(--danger)]">{error}</p> : null}
    </article>
  );
}
