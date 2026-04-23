"use client";

import { useState } from "react";
import { CartPanel } from "@/components/menu/cart-panel";
import { CartSummary } from "@/components/menu/cart-summary";
import { MenuGrid } from "@/components/menu/menu-grid";
import { EmptyState } from "@/components/shared/empty-state";
import { FirebaseWarning } from "@/components/shared/firebase-warning";
import { PageIntro } from "@/components/shared/page-intro";
import { StatusPill } from "@/components/shared/status-pill";
import { useProducts } from "@/hooks/use-products";
import { CartItem, Product } from "@/types";

export function MenuExperience() {
  const { products, loading, error } = useProducts();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);

  function addToCart(product: Product) {
    setCartItems((current) => {
      const existing = current.find((item) => item.id === product.id);

      if (existing) {
        return current.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }

      return [...current, { ...product, quantity: 1 }];
    });
  }

  function increaseQuantity(productId: string) {
    setCartItems((current) =>
      current.map((item) =>
        item.id === productId ? { ...item, quantity: item.quantity + 1 } : item,
      ),
    );
  }

  function decreaseQuantity(productId: string) {
    setCartItems((current) =>
      current
        .map((item) =>
          item.id === productId ? { ...item, quantity: item.quantity - 1 } : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }

  return (
    <section className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <PageIntro
        eyebrow="Customer View"
        title="Crafted drinks, ordered in seconds."
        description="Browse the digital cafe menu, build a cart, add your table number, and send the order directly to the kitchen with real-time Firebase updates."
      />

      <div className="flex flex-wrap items-center gap-3">
        <StatusPill tone="warm">{products.length} menu items</StatusPill>
        <StatusPill>{cartItems.reduce((sum, item) => sum + item.quantity, 0)} items in cart</StatusPill>
        <StatusPill tone="success">Instant order submission</StatusPill>
      </div>

      <FirebaseWarning />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-6">
          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="h-80 animate-pulse rounded-[2rem] bg-white/70"
                />
              ))}
            </div>
          ) : error ? (
            <EmptyState title="Unable to load menu" description={error} />
          ) : products.length === 0 ? (
            <EmptyState
              title="Menu is waiting for products"
              description="Add drinks and pastries from the admin dashboard to publish the customer menu."
            />
          ) : (
            <MenuGrid products={products} onAdd={addToCart} />
          )}
        </div>

        <CartPanel>
          <CartSummary
            items={cartItems}
            onIncrease={increaseQuantity}
            onDecrease={decreaseQuantity}
            onClear={() => setCartItems([])}
          />
        </CartPanel>
      </div>
    </section>
  );
}

