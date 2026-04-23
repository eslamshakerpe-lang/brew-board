"use client";

import { useEffect, useMemo, useState } from "react";
import { CartPanel } from "@/components/menu/cart-panel";
import { CartSummary } from "@/components/menu/cart-summary";
import { MenuGrid } from "@/components/menu/menu-grid";
import { EmptyState } from "@/components/shared/empty-state";
import { FirebaseWarning } from "@/components/shared/firebase-warning";
import { PageIntro } from "@/components/shared/page-intro";
import { StatusPill } from "@/components/shared/status-pill";
import { useProducts } from "@/hooks/use-products";
import { useSessionOrder } from "@/hooks/use-session-order";
import { useTables } from "@/hooks/use-tables";
import { cancelOrder, createOrder, updateExistingOrder } from "@/lib/firebase/orders";
import { CartItem, OrderItem, Product, ServiceType } from "@/types";

const SESSION_STORAGE_KEY = "brewboard-session-id";

function createSessionId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `session-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function orderItemsToCartItems(items: OrderItem[]): CartItem[] {
  return items.map((item) => ({
    id: item.productId,
    name: item.name,
    imageUrl: item.imageUrl,
    price: item.price,
    quantity: item.quantity,
  }));
}

export function MenuExperience() {
  const { products, loading, error } = useProducts();
  const { tables, loading: tablesLoading, error: tablesError } = useTables();
  const [sessionId, setSessionId] = useState<string | null>(null);
  const { order: activeOrder } = useSessionOrder(sessionId);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [serviceType, setServiceType] = useState<ServiceType | null>(null);
  const [selectedTableId, setSelectedTableId] = useState<string | null>(null);
  const [highlightedProductId, setHighlightedProductId] = useState<string | null>(null);
  const [selectionMessage, setSelectionMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [showSuccessState, setShowSuccessState] = useState(false);
  const [orderMode, setOrderMode] = useState<"create" | "append" | "replace">("create");

  useEffect(() => {
    const stored = window.sessionStorage.getItem(SESSION_STORAGE_KEY);

    if (stored) {
      setSessionId(stored);
      return;
    }

    const nextSessionId = createSessionId();
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, nextSessionId);
    setSessionId(nextSessionId);
  }, []);

  useEffect(() => {
    if (!selectionMessage) {
      return;
    }

    const timeout = window.setTimeout(() => {
      setSelectionMessage(null);
      setHighlightedProductId(null);
    }, 1800);

    return () => window.clearTimeout(timeout);
  }, [selectionMessage]);

  useEffect(() => {
    if (activeOrder) {
      setServiceType(activeOrder.serviceType);
      setSelectedTableId(activeOrder.tableId ?? null);

      if (cartItems.length === 0 && !submitting) {
        setShowSuccessState(true);
      }

      if (orderMode === "create") {
        setOrderMode("append");
      }

      return;
    }

    setShowSuccessState(false);
    setOrderMode("create");
  }, [activeOrder, cartItems.length, orderMode, submitting]);

  const availableTables = useMemo(
    () =>
      tables.filter(
        (table) =>
          table.enabled &&
          (table.status === "available" || (sessionId && table.sessionId === sessionId)),
      ),
    [tables, sessionId],
  );
  const items = cartItems;

  function addToCart(product: Product) {
    setShowSuccessState(false);
    setCartItems((current) => {
      const existing = current.find((item) => item.id === product.id);

      if (existing) {
        return current.map((item) =>
          item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }

      return [...current, { ...product, quantity: 1 }];
    });
    setHighlightedProductId(product.id);
    setSelectionMessage(`${product.name} added to your order.`);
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

  function handleServiceTypeChange(value: ServiceType) {
    setServiceType(value);
    setShowSuccessState(false);

    if (value === "takeaway") {
      setSelectedTableId(null);
      setSelectionMessage("Takeaway selected.");
      return;
    }

    setSelectionMessage("Dine-in selected. Choose an available table.");
  }

  function handleTableSelect(tableId: string) {
    setSelectedTableId(tableId);
    const table = availableTables.find((item) => item.id === tableId);
    setSelectionMessage(`${table?.label ?? "Table"} selected.`);
  }

  async function handleSubmitOrder() {
    if (!sessionId) {
      setSubmitError("Session is still starting. Please try again in a moment.");
      return;
    }

    if (!serviceType) {
      setSubmitError("Choose Takeaway or Dine-in before placing the order.");
      return;
    }

    if (serviceType === "dine-in" && !selectedTableId) {
      setSubmitError("Please choose an available table.");
      return;
    }

    if (items.length === 0) {
      setSubmitError("Add at least one item before placing the order.");
      return;
    }

    try {
      setSubmitting(true);
      setSubmitError(null);
      setFeedback(null);

      if (activeOrder && orderMode !== "create") {
        await updateExistingOrder({
          orderId: activeOrder.id,
          sessionId,
          items: cartItems,
          mode: orderMode,
        });
        setFeedback(orderMode === "replace" ? "Order updated successfully." : "Items added to your current order.");
      } else {
        const selectedTable = availableTables.find((table) => table.id === selectedTableId);

        await createOrder({
          sessionId,
          serviceType,
          tableId: serviceType === "dine-in" ? selectedTable?.id : undefined,
          tableNumber: serviceType === "dine-in" ? `${selectedTable?.number ?? ""}` : undefined,
          items: cartItems,
        });
        setFeedback("Order placed successfully.");
      }

      setCartItems([]);
      setShowSuccessState(true);
      setOrderMode("append");
    } catch (caughtError) {
      const message =
        caughtError instanceof Error ? caughtError.message : "Unable to place the order.";
      setSubmitError(message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCancelCurrentOrder() {
    if (!activeOrder || !sessionId) {
      return;
    }

    try {
      setSubmitting(true);
      setSubmitError(null);
      await cancelOrder(activeOrder.id, sessionId);
      setCartItems([]);
      setSelectedTableId(null);
      setFeedback("Order canceled and table released.");
      setShowSuccessState(false);
    } catch (caughtError) {
      const message =
        caughtError instanceof Error ? caughtError.message : "Unable to cancel the order.";
      setSubmitError(message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mx-auto flex w-full max-w-7xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <PageIntro
        eyebrow="Customer View"
        title="Crafted drinks, ordered in seconds."
        description="Browse the digital cafe menu, choose takeaway or dine-in, lock an available table to your session, and manage your live ticket with realtime Firebase updates."
      />

      <div className="flex flex-wrap items-center gap-3">
        <StatusPill tone="warm">{products.length} menu items</StatusPill>
        <StatusPill>{cartItems.reduce((sum, item) => sum + item.quantity, 0)} items in cart</StatusPill>
        {activeOrder ? (
          <StatusPill tone="success">
            {activeOrder.serviceType === "dine-in"
              ? `Table ${activeOrder.tableNumber}`
              : "Takeaway order active"}
          </StatusPill>
        ) : null}
      </div>

      <FirebaseWarning />

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_420px]">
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
            <MenuGrid
              products={products}
              onAdd={addToCart}
              highlightedProductId={highlightedProductId}
            />
          )}
        </div>

        <CartPanel>
          <CartSummary
            items={items}
            serviceType={serviceType}
            tables={tablesLoading ? [] : availableTables}
            selectedTableId={selectedTableId}
            activeOrder={activeOrder}
            orderMode={orderMode}
            submitting={submitting}
            feedback={feedback}
            error={submitError ?? tablesError}
            selectionMessage={selectionMessage}
            onServiceTypeChange={handleServiceTypeChange}
            onTableSelect={handleTableSelect}
            onIncrease={increaseQuantity}
            onDecrease={decreaseQuantity}
            onClear={() => setCartItems([])}
            onSubmitOrder={handleSubmitOrder}
            onAddMoreItems={() => {
              setCartItems([]);
              setOrderMode("append");
              setShowSuccessState(false);
              setFeedback("Add the next round and send it to the same ticket.");
            }}
            onEditCurrentOrder={() => {
              if (!activeOrder) {
                return;
              }

              setCartItems(orderItemsToCartItems(activeOrder.items));
              setOrderMode("replace");
              setShowSuccessState(false);
              setFeedback("Edit the current order, then save your changes.");
            }}
            onCancelCurrentOrder={handleCancelCurrentOrder}
            showSuccessState={showSuccessState}
          />
        </CartPanel>
      </div>
    </section>
  );
}
