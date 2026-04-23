"use client";

import { useEffect, useState } from "react";
import { subscribeToSessionActiveOrder } from "@/lib/firebase/orders";
import { Order } from "@/types";

export function useSessionOrder(sessionId: string | null) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(Boolean(sessionId));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId) {
      setOrder(null);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const unsubscribe = subscribeToSessionActiveOrder(
        sessionId,
        (nextOrder) => {
          setOrder(nextOrder);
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
        caughtError instanceof Error ? caughtError.message : "Unable to load active order.";
      setError(message);
      setLoading(false);
    }
  }, [sessionId]);

  return { order, loading, error };
}
