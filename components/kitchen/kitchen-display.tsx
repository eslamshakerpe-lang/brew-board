"use client";

import { EmptyState } from "@/components/shared/empty-state";
import { FirebaseWarning } from "@/components/shared/firebase-warning";
import { PageIntro } from "@/components/shared/page-intro";
import { StatusPill } from "@/components/shared/status-pill";
import { useOrders } from "@/hooks/use-orders";
import { OrderCard } from "./order-card";

export function KitchenDisplay() {
  const { orders, loading, error } = useOrders();

  return (
    <section className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <PageIntro
        eyebrow="Chef View"
        title="Keep the barista line moving in real time."
        description="Watch incoming tickets appear instantly with Firestore listeners, track dine-in tables or takeaway orders, and archive completed tickets while automatically freeing tables."
      />

      <div className="flex flex-wrap items-center gap-3">
        <StatusPill tone="warm">{orders.length} active tickets</StatusPill>
        <StatusPill>Realtime order stream</StatusPill>
        <StatusPill tone="success">One-tap completion</StatusPill>
      </div>

      <FirebaseWarning />

      {loading ? (
        <div className="grid gap-5 lg:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-72 animate-pulse rounded-[2rem] bg-white/70" />
          ))}
        </div>
      ) : error ? (
        <EmptyState title="Unable to load kitchen tickets" description={error} />
      ) : orders.length === 0 ? (
        <EmptyState
          title="No active orders"
          description="New orders will appear here instantly as customers confirm their carts."
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-2 2xl:grid-cols-3">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </section>
  );
}
