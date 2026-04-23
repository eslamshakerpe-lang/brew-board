"use client";

import { CompletedOrdersPanel } from "@/components/admin/completed-orders-panel";
import { DailySummaryCard } from "@/components/admin/daily-summary-card";
import { InventoryList } from "@/components/admin/inventory-list";
import { ProductForm } from "@/components/admin/product-form";
import { TableManagement } from "@/components/admin/table-management";
import { EmptyState } from "@/components/shared/empty-state";
import { FirebaseWarning } from "@/components/shared/firebase-warning";
import { PageIntro } from "@/components/shared/page-intro";
import { StatusPill } from "@/components/shared/status-pill";
import { useCompletedOrders } from "@/hooks/use-completed-orders";
import { useProducts } from "@/hooks/use-products";
import { useTableSettings } from "@/hooks/use-table-settings";
import { useTables } from "@/hooks/use-tables";

export function AdminDashboard() {
  const { products, loading, error } = useProducts();
  const { settings } = useTableSettings();
  const { tables } = useTables();
  const { orders: completedOrders, dailySummary } = useCompletedOrders();

  return (
    <section className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <PageIntro
        eyebrow="Owner View"
        title="Run the menu like a modern coffee bar."
        description="Manage product uploads, keep pricing sharp, and control the live inventory that powers both the customer menu and kitchen workflow."
      />

      <div className="flex flex-wrap items-center gap-3">
        <StatusPill tone="warm">Realtime table control</StatusPill>
        <StatusPill>{products.length} published products</StatusPill>
        <StatusPill tone="success">Realtime inventory updates</StatusPill>
        <StatusPill>{settings.tableCount} active tables</StatusPill>
      </div>

      <FirebaseWarning />

      <div className="grid gap-8 xl:grid-cols-[420px_minmax(0,1fr)]">
        <ProductForm />

        {loading ? (
          <div className="h-96 animate-pulse rounded-[2rem] bg-white/70" />
        ) : error ? (
          <EmptyState title="Unable to load inventory" description={error} />
        ) : products.length === 0 ? (
          <EmptyState
            title="No products yet"
            description="Use the add product form to publish the first drink or pastry to your menu."
          />
        ) : (
          <InventoryList products={products} />
        )}
      </div>

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
        <TableManagement tableCount={settings.tableCount} tables={tables} />
        <DailySummaryCard summary={dailySummary} />
      </div>

      <CompletedOrdersPanel orders={completedOrders} />
    </section>
  );
}
