"use client";

import Image from "next/image";
import { EmptyState } from "@/components/shared/empty-state";
import { formatCurrency } from "@/lib/utils";
import { CartItem, Order, ServiceType, TableRecord } from "@/types";

type CartSummaryProps = {
  items: CartItem[];
  serviceType: ServiceType | null;
  tables: TableRecord[];
  selectedTableId: string | null;
  activeOrder: Order | null;
  orderMode: "create" | "append" | "replace";
  submitting: boolean;
  feedback: string | null;
  error: string | null;
  selectionMessage: string | null;
  onServiceTypeChange: (value: ServiceType) => void;
  onTableSelect: (tableId: string) => void;
  onIncrease: (productId: string) => void;
  onDecrease: (productId: string) => void;
  onClear: () => void;
  onSubmitOrder: () => void;
  onAddMoreItems: () => void;
  onEditCurrentOrder: () => void;
  onCancelCurrentOrder: () => void;
  showSuccessState: boolean;
};

function orderActionLabel(mode: CartSummaryProps["orderMode"]) {
  if (mode === "append") {
    return "Add Items To Current Order";
  }

  if (mode === "replace") {
    return "Save Order Changes";
  }

  return "Order Now";
}

export function CartSummary({
  items,
  serviceType,
  tables,
  selectedTableId,
  activeOrder,
  orderMode,
  submitting,
  feedback,
  error,
  selectionMessage,
  onServiceTypeChange,
  onTableSelect,
  onIncrease,
  onDecrease,
  onClear,
  onSubmitOrder,
  onAddMoreItems,
  onEditCurrentOrder,
  onCancelCurrentOrder,
  showSuccessState,
}: CartSummaryProps) {
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const currentTableLabel =
    tables.find((table) => table.id === selectedTableId)?.label ?? activeOrder?.tableNumber;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Your Order</h2>
          <p className="text-sm text-[color:var(--muted)]">
            {activeOrder
              ? "Your live ticket is locked to this session and synced to the kitchen."
              : "Choose how you're ordering, then build the ticket."}
          </p>
        </div>
        {items.length > 0 && !showSuccessState ? (
          <button
            type="button"
            onClick={onClear}
            className="text-sm font-semibold text-[color:var(--danger)]"
          >
            Clear
          </button>
        ) : null}
      </div>

      {activeOrder ? (
        <div className="rounded-[2rem] border border-emerald-200 bg-emerald-50/80 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-700">
            Current Session
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-[color:var(--primary)]">
              {activeOrder.serviceType === "dine-in"
                ? `Table ${activeOrder.tableNumber}`
                : "Takeaway"}
            </span>
            <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-[color:var(--muted)]">
              {activeOrder.items.length} line items
            </span>
            <span className="rounded-full bg-white px-3 py-1 text-sm font-semibold text-[color:var(--muted)]">
              {formatCurrency(activeOrder.total)}
            </span>
          </div>
        </div>
      ) : null}

      {selectionMessage ? (
        <div className="rounded-2xl border border-[color:rgba(217,143,65,0.24)] bg-[color:rgba(255,255,255,0.86)] px-4 py-3 text-sm font-medium text-[color:var(--primary)]">
          {selectionMessage}
        </div>
      ) : null}

      {showSuccessState && activeOrder ? (
        <div className="space-y-4 rounded-[2rem] border border-emerald-200 bg-white/90 p-5">
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-full bg-emerald-500 text-xs font-bold uppercase tracking-[0.18em] text-white">
              Sent
            </div>
            <div>
              <h3 className="text-xl font-semibold">Order Placed Successfully</h3>
              <p className="text-sm text-[color:var(--muted)]">
                {activeOrder.serviceType === "dine-in"
                  ? `You are seated at Table ${activeOrder.tableNumber}.`
                  : "Your takeaway order is now in the kitchen queue."}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[color:var(--line)] bg-[color:var(--background-alt)] p-4">
            <p className="text-sm font-semibold text-[color:var(--muted)]">Post-Order Menu</p>
            <div className="mt-3 grid gap-3">
              <button
                type="button"
                onClick={onAddMoreItems}
                className="rounded-2xl bg-[color:var(--primary)] px-4 py-3 font-semibold text-white transition hover:bg-[color:var(--primary-strong)]"
              >
                Add more items to this order
              </button>
              <button
                type="button"
                onClick={onEditCurrentOrder}
                className="rounded-2xl border border-[color:var(--line)] bg-white px-4 py-3 font-semibold text-[color:var(--primary)]"
              >
                Edit current order
              </button>
              <button
                type="button"
                onClick={onCancelCurrentOrder}
                className="rounded-2xl bg-rose-100 px-4 py-3 font-semibold text-rose-800"
              >
                Cancel order
              </button>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="rounded-[2rem] border border-[color:var(--line)] bg-white/80 p-4">
            <p className="text-sm font-semibold text-[color:var(--muted)]">Service Type</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {(["takeaway", "dine-in"] as ServiceType[]).map((value) => {
                const isSelected = serviceType === value;

                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => onServiceTypeChange(value)}
                    className={`rounded-[1.5rem] border px-4 py-4 text-left transition ${
                      isSelected
                        ? "border-[color:var(--accent)] bg-[color:rgba(217,143,65,0.12)] shadow-[0_0_0_4px_rgba(217,143,65,0.12)]"
                        : "border-[color:var(--line)] bg-white hover:border-[color:rgba(217,143,65,0.24)]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-[color:var(--text)]">
                        {value === "takeaway" ? "Takeaway" : "Dine-in (Table)"}
                      </span>
                      {isSelected ? (
                        <span className="rounded-full bg-emerald-500 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white">
                          Yes
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-2 text-sm text-[color:var(--muted)]">
                      {value === "takeaway"
                        ? "No table lock required. Order and pick up at the counter."
                        : "Choose an available table. It will stay locked to your session."}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {serviceType === "dine-in" ? (
            <div className="rounded-[2rem] border border-[color:var(--line)] bg-white/80 p-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[color:var(--muted)]">Available Tables</p>
                  <p className="text-xs text-[color:var(--muted)]">
                    Only available tables or your locked table are selectable.
                  </p>
                </div>
                {currentTableLabel ? (
                  <span className="rounded-full bg-[color:rgba(217,143,65,0.14)] px-3 py-1 text-sm font-semibold text-[color:var(--primary)]">
                    {currentTableLabel}
                  </span>
                ) : null}
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {tables.length === 0 ? (
                  <p className="col-span-full text-sm text-[color:var(--muted)]">
                    No tables are configured yet.
                  </p>
                ) : (
                  tables.map((table) => {
                    const isSelected = selectedTableId === table.id;
                    const isLocked =
                      table.status === "occupied" &&
                      table.sessionId !== activeOrder?.sessionId;

                    return (
                      <button
                        key={table.id}
                        type="button"
                        onClick={() => onTableSelect(table.id)}
                        disabled={isLocked}
                        className={`rounded-[1.35rem] border px-3 py-3 text-left transition ${
                          isSelected
                            ? "border-[color:var(--accent)] bg-[color:rgba(217,143,65,0.12)]"
                            : isLocked
                              ? "cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400"
                              : "border-[color:var(--line)] bg-white hover:border-[color:rgba(217,143,65,0.24)]"
                        }`}
                      >
                        <p className="font-semibold">{table.label}</p>
                        <p className="mt-1 text-xs text-[color:var(--muted)]">
                          {isLocked
                            ? "Occupied"
                            : table.status === "occupied"
                              ? "Locked by you"
                              : "Available"}
                        </p>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          ) : null}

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
            <div className="flex items-center justify-between">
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
              onClick={onSubmitOrder}
              disabled={
                submitting ||
                items.length === 0 ||
                !serviceType ||
                (serviceType === "dine-in" && !selectedTableId)
              }
              className="mt-4 w-full rounded-2xl bg-[color:var(--primary)] px-4 py-3 font-semibold text-white transition hover:bg-[color:var(--primary-strong)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Sending order..." : orderActionLabel(orderMode)}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
