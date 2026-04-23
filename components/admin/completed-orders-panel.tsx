"use client";

import { formatCurrency, formatOrderDate } from "@/lib/utils";
import { Order } from "@/types";

type CompletedOrdersPanelProps = {
  orders: Order[];
};

export function CompletedOrdersPanel({ orders }: CompletedOrdersPanelProps) {
  return (
    <section className="glass-panel rounded-[2rem] p-6">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold">Completed Orders</h2>
          <p className="mt-2 text-sm leading-6 text-[color:var(--muted)]">
            Archived order history for end-of-day tracking, customer disputes, and item analytics.
          </p>
        </div>
        <span className="rounded-full bg-white/80 px-3 py-1 text-sm font-semibold text-[color:var(--muted)]">
          {orders.length} archived
        </span>
      </div>

      <div className="space-y-4">
        {orders.length === 0 ? (
          <p className="text-sm text-[color:var(--muted)]">No completed orders yet.</p>
        ) : (
          orders.map((order) => (
            <article
              key={order.id}
              className="rounded-[1.75rem] border border-[color:var(--line)] bg-white/80 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[color:var(--accent)]">
                    {order.serviceType === "dine-in" ? `Table ${order.tableNumber}` : "Takeaway"}
                  </p>
                  <h3 className="mt-2 text-lg font-semibold">Completed Ticket</h3>
                  <p className="text-sm text-[color:var(--muted)]">
                    {formatOrderDate(order.completedAt ?? order.updatedAt ?? order.createdAt)}
                  </p>
                </div>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-800">
                  {formatCurrency(order.total)}
                </span>
              </div>

              <div className="mt-4 space-y-2">
                {order.items.map((item) => (
                  <div
                    key={`${order.id}-${item.productId}`}
                    className="flex items-center justify-between rounded-2xl bg-[color:var(--background-alt)] px-4 py-3"
                  >
                    <span className="font-medium">
                      {item.quantity} x {item.name}
                    </span>
                    <span className="text-sm font-semibold text-[color:var(--muted)]">
                      {formatCurrency(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}

