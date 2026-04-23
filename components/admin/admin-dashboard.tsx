"use client";

import { InventoryList } from "@/components/admin/inventory-list";
import { ProductForm } from "@/components/admin/product-form";
import { EmptyState } from "@/components/shared/empty-state";
import { FirebaseWarning } from "@/components/shared/firebase-warning";
import { PageIntro } from "@/components/shared/page-intro";
import { StatusPill } from "@/components/shared/status-pill";
import { useProducts } from "@/hooks/use-products";

export function AdminDashboard() {
  const { products, loading, error } = useProducts();

  return (
    <section className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <PageIntro
        eyebrow="Owner View"
        title="Run the menu like a modern coffee bar."
        description="Manage product uploads, keep pricing sharp, and control the live inventory that powers both the customer menu and kitchen workflow."
      />

      <div className="flex flex-wrap items-center gap-3">
        <StatusPill tone="warm">Firebase Storage image hosting</StatusPill>
        <StatusPill>{products.length} published products</StatusPill>
        <StatusPill tone="success">Realtime inventory updates</StatusPill>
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
    </section>
  );
}

