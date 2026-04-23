"use client";

import { useState } from "react";
import { formatCurrency } from "@/lib/utils";
import { DailySummary } from "@/types";

type DailySummaryCardProps = {
  summary: DailySummary;
};

export function DailySummaryCard({ summary }: DailySummaryCardProps) {
  const [refreshedAt, setRefreshedAt] = useState<Date | null>(null);

  return (
    <section className="glass-panel rounded-[2rem] p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold">Daily Summary</h2>
          <p className="mt-2 text-sm leading-6 text-[color:var(--muted)]">
            Live financial snapshot for today. It updates automatically as orders are completed.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setRefreshedAt(new Date())}
          className="rounded-2xl border border-[color:var(--line)] bg-white px-4 py-3 text-sm font-semibold text-[color:var(--primary)]"
        >
          Refresh Summary
        </button>
      </div>

      {refreshedAt ? (
        <p className="mt-4 text-xs font-medium uppercase tracking-[0.2em] text-[color:var(--muted)]">
          Refreshed manually
        </p>
      ) : null}

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-[1.5rem] bg-white/80 p-4">
          <p className="text-sm text-[color:var(--muted)]">Total Sales</p>
          <p className="mt-2 text-3xl font-bold">{formatCurrency(summary.totalSales)}</p>
        </div>
        <div className="rounded-[1.5rem] bg-white/80 p-4">
          <p className="text-sm text-[color:var(--muted)]">Completed Orders</p>
          <p className="mt-2 text-3xl font-bold">{summary.completedOrders}</p>
        </div>
        <div className="rounded-[1.5rem] bg-white/80 p-4">
          <p className="text-sm text-[color:var(--muted)]">Report Day</p>
          <p className="mt-2 text-3xl font-bold">{summary.dateKey}</p>
        </div>
      </div>

      <div className="mt-6">
        <h3 className="text-lg font-semibold">Inventory Analytics</h3>
        <div className="mt-3 space-y-3">
          {summary.itemsSold.length === 0 ? (
            <p className="text-sm text-[color:var(--muted)]">No completed sales recorded today.</p>
          ) : (
            summary.itemsSold.map((item) => (
              <div
                key={item.productId}
                className="flex items-center justify-between rounded-2xl border border-[color:var(--line)] bg-white/80 px-4 py-3"
              >
                <div>
                  <p className="font-semibold">{item.name}</p>
                  <p className="text-sm text-[color:var(--muted)]">
                    {item.quantity} sold
                  </p>
                </div>
                <span className="text-sm font-semibold text-[color:var(--primary)]">
                  {formatCurrency(item.revenue)}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
