"use client";

import { useEffect, useState } from "react";
import { subscribeToOrdersByStatus } from "@/lib/firebase/orders";
import { Order, OrderStatus } from "@/types";

export function useOrders(statuses: OrderStatus[] = ["active"]) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const statusKey = statuses.join("|");

  useEffect(() => {
    try {
      setLoading(true);
      const unsubscribe = subscribeToOrdersByStatus(
        statuses,
        (nextOrders) => {
          setOrders(nextOrders);
          setLoading(false);
        },
        (message) => {
          setError(message);
          setLoading(false);
        },
      );

      return unsubscribe;
    } catch (caughtError) {
      const message =
        caughtError instanceof Error ? caughtError.message : "Unable to load active orders.";
      setError(message);
      setLoading(false);
    }
  }, [statusKey]);

  return { orders, loading, error };
}
