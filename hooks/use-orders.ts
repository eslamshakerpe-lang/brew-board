"use client";

import { useEffect, useState } from "react";
import { subscribeToActiveOrders } from "@/lib/firebase/orders";
import { Order } from "@/types";

export function useOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const unsubscribe = subscribeToActiveOrders(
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
  }, []);

  return { orders, loading, error };
}
